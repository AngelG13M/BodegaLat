/** Tareas de producción y sus avances (registros finalizados). */
import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
  deleteDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { diaLima } from "@/lib/dates";
import { TIPO_VALUES } from "@/lib/constants";
import type { Avance, RangoDias, Tarea, TareaInput, Tipo } from "@/types";
import { aFecha, num, porFechaAsc, porFechaDesc, txt, type Snap } from "./common";

const colTareas = () => collection(db(), "tareas");
const colAvances = () => collection(db(), "avances");

function tipoSeguro(v: unknown): Tipo {
  return TIPO_VALUES.includes(v as Tipo) ? (v as Tipo) : "frasco_original";
}

function aTarea(s: Snap): Tarea {
  const d = s.data();
  return {
    id: s.id,
    tipo: tipoSeguro(d.tipo),
    producto: txt(d.producto),
    lote: txt(d.lote),
    cantidadTotal: num(d.cantidadTotal),
    cantidadHecha: num(d.cantidadHecha),
    responsable: txt(d.responsable),
    estado: d.estado === "finalizada" ? "finalizada" : "pendiente",
    creadaEn: aFecha(d.creadaEn),
    actualizadaEn: aFecha(d.actualizadaEn),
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
    cantidad: num(d.cantidad),
    responsable: txt(d.responsable),
    fecha: aFecha(d.fecha),
    dia: txt(d.dia),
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
          .map(aTarea)
          .sort((a, b) => (b.creadaEn?.getTime() ?? Infinity) - (a.creadaEn?.getTime() ?? Infinity)),
      ),
    onError,
  );
}

export function crearTarea(input: TareaInput) {
  return addDoc(colTareas(), {
    ...input,
    cantidadHecha: 0,
    estado: "pendiente",
    creadaEn: serverTimestamp(),
    actualizadaEn: serverTimestamp(),
  });
}

/** Edita una tarea pendiente. El total no puede quedar por debajo de lo ya hecho. */
export async function actualizarTarea(id: string, input: TareaInput): Promise<void> {
  await runTransaction(db(), async (tx) => {
    const ref = doc(colTareas(), id);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("La tarea ya no existe.");
    const hecha = num(snap.data().cantidadHecha);
    if (input.cantidadTotal < hecha) {
      throw new Error(`La cantidad no puede ser menor a lo ya hecho (${hecha}).`);
    }
    tx.update(ref, {
      ...input,
      estado: input.cantidadTotal === hecha ? "finalizada" : "pendiente",
      actualizadaEn: serverTimestamp(),
    });
  });
}

/** Elimina una tarea pendiente. Sus avances ya registrados se conservan. */
export function eliminarTarea(id: string) {
  return deleteDoc(doc(colTareas(), id));
}

/**
 * Registra cantidad hecha: crea el avance (FINALIZADO, fecha de hoy) y
 * actualiza la tarea. Si se completa, la tarea pasa a "finalizada".
 * Devuelve true si la tarea quedó completa.
 */
export async function registrarAvance(tareaId: string, cantidad: number): Promise<boolean> {
  return runTransaction(db(), async (tx) => {
    const ref = doc(colTareas(), tareaId);
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error("La tarea ya no existe.");
    const tarea = aTarea(snap as Snap);
    if (tarea.estado !== "pendiente") throw new Error("La tarea ya fue completada.");

    const restante = tarea.cantidadTotal - tarea.cantidadHecha;
    if (cantidad < 1 || cantidad > restante) {
      throw new Error(`La cantidad debe estar entre 1 y ${restante}.`);
    }
    const nuevaHecha = tarea.cantidadHecha + cantidad;
    const completa = nuevaHecha >= tarea.cantidadTotal;

    tx.update(ref, {
      cantidadHecha: nuevaHecha,
      estado: completa ? "finalizada" : "pendiente",
      actualizadaEn: serverTimestamp(),
    });
    tx.set(doc(colAvances()), {
      tareaId,
      tipo: tarea.tipo,
      producto: tarea.producto,
      lote: tarea.lote,
      cantidad,
      responsable: tarea.responsable,
      fecha: serverTimestamp(),
      dia: diaLima(),
    });
    return completa;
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
 * Anula un avance registrado por error: se elimina y la cantidad vuelve
 * a la tarea (que regresa a Pendientes si estaba completa).
 */
export async function anularAvance(avanceId: string): Promise<void> {
  await runTransaction(db(), async (tx) => {
    const avRef = doc(colAvances(), avanceId);
    const avSnap = await tx.get(avRef);
    if (!avSnap.exists()) return;
    const avance = aAvance(avSnap as Snap);

    const tareaRef = avance.tareaId ? doc(colTareas(), avance.tareaId) : null;
    const tareaSnap = tareaRef ? await tx.get(tareaRef) : null;

    if (tareaRef && tareaSnap?.exists()) {
      const hecha = Math.max(0, num(tareaSnap.data().cantidadHecha) - avance.cantidad);
      tx.update(tareaRef, {
        cantidadHecha: hecha,
        estado: "pendiente",
        actualizadaEn: serverTimestamp(),
      });
    }
    tx.delete(avRef);
  });
}
