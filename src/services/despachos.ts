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
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { diaLima } from "@/lib/dates";
import { conTotales } from "@/lib/cajas";
import type { Despacho, DespachoInput, RangoDias } from "@/types";
import { aFecha, leerCantidadDoc, leerInventario, porFechaAsc, porFechaDesc, txt, type Snap } from "./common";

const colDespachos = () => collection(db(), "despachos");

function aDespacho(s: Snap): Despacho {
  const d = s.data();
  return {
    id: s.id,
    tipo: d.tipo === "sachet_original" ? "sachet_original" : "frasco_original",
    producto: txt(d.producto),
    lote: txt(d.lote),
    fecha: aFecha(d.fecha),
    dia: txt(d.dia),
    ...leerCantidadDoc(d),
    ...leerInventario(d),
  };
}

function datosDespacho(input: DespachoInput) {
  return {
    tipo: input.tipo,
    producto: input.producto,
    lote: input.lote,
    ...conTotales(input),
  };
}

function queryDespachos({ desde, hasta }: RangoDias) {
  return query(
    colDespachos(),
    where("dia", ">=", desde),
    where("dia", "<=", hasta),
    orderBy("dia", "desc"),
  );
}

export function escucharDespachos(
  rango: RangoDias,
  onData: (despachos: Despacho[]) => void,
  onError: (err: Error) => void,
): () => void {
  return onSnapshot(
    queryDespachos(rango),
    (snap) => onData(snap.docs.map(aDespacho).sort(porFechaDesc)),
    onError,
  );
}

export async function obtenerDespachos(rango: RangoDias): Promise<Despacho[]> {
  const snap = await getDocs(queryDespachos(rango));
  return snap.docs
    .map(aDespacho)
    .sort((a, b) => a.dia.localeCompare(b.dia) || porFechaAsc(a, b));
}

/** La fecha es automática: el día actual en Lima. */
export function crearDespacho(input: DespachoInput) {
  return addDoc(colDespachos(), {
    ...datosDespacho(input),
    fecha: serverTimestamp(),
    dia: diaLima(),
  });
}

/** Edita los datos del despacho; conserva su fecha original. Quita los campos antiguos "cantidad" y "saldo". */
export function actualizarDespacho(id: string, input: DespachoInput) {
  return updateDoc(doc(colDespachos(), id), {
    ...datosDespacho(input),
    cantidad: deleteField(),
    saldo: deleteField(),
  });
}

export function eliminarDespacho(id: string) {
  return deleteDoc(doc(colDespachos(), id));
}
