/** Tareas de producción (en cajas) y sus avances (registros finalizados). */
import {
  addDoc,
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { diaLima } from "@/lib/dates";
import { TIPO_VALUES } from "@/lib/constants";
import { cajasPendientes, conTotales, estaCompleta } from "@/lib/cajas";
import type { Avance, RangoDias, Tarea, TareaInput, Tipo } from "@/types";
import {
  aFecha,
  leerCantidadDoc,
  leerInventario,
  leerSaldos,
  num,
  porFechaAsc,
  porFechaDesc,
  txt,
  type Snap,
} from "./common";

const colTareas = () => collection(db(), "tareas");
const colAvances = () => collection(db(), "avances");

function tipoSeguro(v: unknown): Tipo {
  return TIPO_VALUES.includes(v as Tipo) ? (v as Tipo) : "frasco_original";
}

/** saldosHechos alineado con saldos (admite el formato anterior "saldoHecho"). */
function leerSaldosHechos(d: DocumentData, cantidad: number): boolean[] {
  if (Array.isArray(d.saldosHechos)) {
    return Array.from({ length: cantidad }, (_, i) => d.saldosHechos[i] === true);
  }
  return Array.from({ length: cantidad }, () => d.saldoHecho === true);
}

function aTarea(id: string, d: DocumentData): Tarea {
  const base = {
    id,
    tipo: tipoSeguro(d.tipo),
    producto: txt(d.producto),
    lote: txt(d.lote),
    responsable: txt(d.responsable),
    estado: d.estado === "finalizada" ? ("finalizada" as const) : ("pendiente" as const),
    creadaEn: aFecha(d.creadaEn),
    actualizadaEn: aFecha(d.actualizadaEn),
  };

  if (typeof d.unidadesPorCaja !== "number") {
    // Modelo con solo "cantidad" (cantidadTotal / cantidadHecha): una "caja" con lo que falta.
    const total = num(d.cantidadTotal);
    const restante = Math.max(0, total - num(d.cantidadHecha));
    const finalizada = base.estado === "finalizada";
    return {
      ...base,
      unidadesPorCaja: Math.max(1, finalizada ? total : restante),
      cajas: 1,
      saldos: [],
      cajasHechas: finalizada ? 1 : 0,
      saldosHechos: [],
      legado: true,
    };
  }

  const saldos = leerSaldos(d);
  return {
    ...base,
    unidadesPorCaja: num(d.unidadesPorCaja),
    cajas: num(d.cajas),
    saldos,
    cajasHechas: num(d.cajasHechas),
    saldosHechos: leerSaldosHechos(d, saldos.length),
    legado: false,
  };
}

/** Campos de cantidad/progreso. Borra los campos de formatos anteriores si existieran. */
function camposCantidadTarea(
  t: Pick<Tarea, "unidadesPorCaja" | "cajas" | "saldos" | "cajasHechas" | "saldosHechos">,
) {
  return {
    unidadesPorCaja: t.unidadesPorCaja,
    cajas: t.cajas,
    saldos: t.saldos,
    cajasHechas: t.cajasHechas,
    saldosHechos: t.saldosHechos,
    estado: estaCompleta(t) ? "finalizada" : "pendiente",
    actualizadaEn: serverTimestamp(),
    cantidadTotal: deleteField(),
    cantidadHecha: deleteField(),
    saldo: deleteField(),
    saldoHecho: deleteField(),
  };
}

function aAvance(s: Snap): Avance {
  const d = s.data();
  return {
    id: s.id,
    tareaId: txt(d.tareaId),
    tipo: tipoSeguro(d.tipo),
    producto: txt(d.producto),
    lote: txt(d.lote),
    responsable: txt(d.responsable),
    fecha: aFecha(d.fecha),
    dia: txt(d.dia),
    ...leerCantidadDoc(d),
    ...leerInventario(d),
  };
}

// --- Tareas ---

export function escucharPendientes(
  onData: (tareas: Tarea[]) => void,
  onError: (err: Error) => void,
): () => void {
  const q = query(colTareas(), where("estado", "==", "pendiente"));
  return onSnapshot(
    q,
    (snap) =>
      onData(
        snap.docs
          .map((s) => aTarea(s.id, s.data()))
          .sort((a, b) => (b.creadaEn?.getTime() ?? Infinity) - (a.creadaEn?.getTime() ?? Infinity)),
      ),
    onError,
  );
}

export function crearTarea(input: TareaInput) {
  return addDoc(colTareas(), {
    tipo: input.tipo,
    producto: input.producto,
    lote: input.lote,
    responsable: input.responsable,
    unidadesPorCaja: input.unidadesPorCaja,
    cajas: input.cajas,
    saldos: input.saldos,
    cajasHechas: 0,
    saldosHechos: input.saldos.map(() => false),
    estado: "pendiente",
    creadaEn: serverTimestamp(),
    actualizadaEn: serverTimestamp(),
  });
}

/**
 * Conserva qué saldos ya estaban hechos al editar: cada saldo nuevo toma el
 * estado de un saldo anterior con el mismo número de unidades.
 */
function reasignarSaldosHechos(actual: Tarea, nuevos: number[]): boolean[] {
  const hechos = actual.saldos.filter((_, i) => actual.saldosHechos[i]);
  return nuevos.map((n) => {
    const i = hechos.indexOf(n);
    if (i < 0) return false;
    hechos.splice(i, 1);
    return true;
  });
}

/**
 * Edita una tarea. Las cajas no pueden quedar por debajo de las ya hechas.
 * Devuelve true si con el cambio la tarea queda completa.
 */
export async function actualizarTarea(id: string, input: TareaInput): Promise<boolean> {
  return runTransaction(db(), async (tx) => {
    const ref = doc(colTareas(), id);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("La tarea ya no existe.");
    const actual = aTarea(snap.id, snap.data());
    if (input.cajas < actual.cajasHechas) {
      throw new Error(`Las cajas no pueden ser menos que las ya hechas (${actual.cajasHechas}).`);
    }
    const nueva = {
      ...actual,
      unidadesPorCaja: input.unidadesPorCaja,
      cajas: input.cajas,
      saldos: input.saldos,
      saldosHechos: reasignarSaldosHechos(actual, input.saldos),
    };
    tx.update(ref, {
      tipo: input.tipo,
      producto: input.producto,
      lote: input.lote,
      responsable: input.responsable,
      ...camposCantidadTarea(nueva),
    });
    return estaCompleta(nueva);
  });
}

/** Elimina una tarea. Sus avances ya registrados se conservan. */
export function eliminarTarea(id: string) {
  return deleteDoc(doc(colTareas(), id));
}

export interface AvanceInput {
  /** Cajas llenas terminadas en este avance. */
  cajas: number;
  /** Índices (en tarea.saldos) de las cajas de saldo terminadas en este avance. */
  saldos: number[];
}

/**
 * Registra lo terminado: crea el avance (FINALIZADO, fecha de hoy) y
 * actualiza la tarea. Devuelve true si la tarea quedó completa.
 */
export async function registrarAvance(tareaId: string, input: AvanceInput): Promise<boolean> {
  return runTransaction(db(), async (tx) => {
    const ref = doc(colTareas(), tareaId);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("La tarea ya no existe.");
    const tarea = aTarea(snap.id, snap.data());
    if (tarea.estado !== "pendiente") throw new Error("La tarea ya fue completada.");

    const pendientes = cajasPendientes(tarea);
    if (!Number.isInteger(input.cajas) || input.cajas < 0 || input.cajas > pendientes) {
      throw new Error(`Las cajas deben estar entre 0 y ${pendientes}.`);
    }
    const indices = Array.from(new Set(input.saldos)).sort((a, b) => a - b);
    for (const i of indices) {
      if (i < 0 || i >= tarea.saldos.length) throw new Error("Caja de saldo no válida.");
      if (tarea.saldosHechos[i]) throw new Error("Esa caja de saldo ya estaba terminada.");
    }
    if (input.cajas === 0 && indices.length === 0) {
      throw new Error("Indica al menos 1 caja o 1 caja de saldo.");
    }

    const saldosHechos = tarea.saldosHechos.map((h, i) => h || indices.includes(i));
    const nueva = { ...tarea, cajasHechas: tarea.cajasHechas + input.cajas, saldosHechos };
    tx.update(ref, camposCantidadTarea(nueva));
    tx.set(doc(colAvances()), {
      tareaId,
      tipo: tarea.tipo,
      producto: tarea.producto,
      lote: tarea.lote,
      responsable: tarea.responsable,
      ...conTotales({
        unidadesPorCaja: tarea.unidadesPorCaja,
        cajas: input.cajas,
        saldos: indices.map((i) => tarea.saldos[i]),
      }),
      fecha: serverTimestamp(),
      dia: diaLima(),
    });
    return estaCompleta(nueva);
  });
}

// --- Avances (finalizados) ---

function queryAvances({ desde, hasta }: RangoDias) {
  return query(
    colAvances(),
    where("dia", ">=", desde),
    where("dia", "<=", hasta),
    orderBy("dia", "desc"),
  );
}

export function escucharAvances(
  rango: RangoDias,
  onData: (avances: Avance[]) => void,
  onError: (err: Error) => void,
): () => void {
  return onSnapshot(
    queryAvances(rango),
    (snap) => onData(snap.docs.map(aAvance).sort(porFechaDesc)),
    onError,
  );
}

/** Para el reporte: orden cronológico ascendente. */
export async function obtenerAvances(rango: RangoDias): Promise<Avance[]> {
  const snap = await getDocs(queryAvances(rango));
  return snap.docs
    .map(aAvance)
    .sort((a, b) => a.dia.localeCompare(b.dia) || porFechaAsc(a, b));
}

/**
 * Anula un avance registrado por error: se elimina y sus cajas y saldos
 * vuelven a la tarea, que regresa a Pendientes. Los saldos se devuelven
 * buscando en la tarea una caja de saldo hecha con las mismas unidades.
 * Los avances con solo "cantidad" (formato antiguo) solo se eliminan.
 */
export async function anularAvance(avanceId: string): Promise<void> {
  await runTransaction(db(), async (tx) => {
    const avRef = doc(colAvances(), avanceId);
    const avSnap = await tx.get(avRef);
    if (!avSnap.exists()) return;
    const avance = aAvance(avSnap as Snap);

    const tareaRef = avance.tareaId && !avance.legado ? doc(colTareas(), avance.tareaId) : null;
    const tareaSnap = tareaRef ? await tx.get(tareaRef) : null;

    if (tareaRef && tareaSnap?.exists()) {
      const tarea = aTarea(tareaSnap.id, tareaSnap.data());
      if (!tarea.legado) {
        const saldosHechos = [...tarea.saldosHechos];
        for (const unidades of avance.saldos) {
          const i = tarea.saldos.findIndex((n, j) => n === unidades && saldosHechos[j]);
          if (i >= 0) saldosHechos[i] = false;
        }
        tx.update(
          tareaRef,
          camposCantidadTarea({
            ...tarea,
            cajasHechas: Math.max(0, tarea.cajasHechas - avance.cajas),
            saldosHechos,
          }),
        );
      }
    }
    tx.delete(avRef);
  });
}
