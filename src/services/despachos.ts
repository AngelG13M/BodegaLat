import {
  addDoc,
  collection,
  deleteDoc,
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
import type { Despacho, DespachoInput, RangoDias } from "@/types";
import { aFecha, num, porFechaAsc, porFechaDesc, txt, type Snap } from "./common";

const colDespachos = () => collection(db(), "despachos");

function aDespacho(s: Snap): Despacho {
  const d = s.data();
  return {
    id: s.id,
    tipo: d.tipo === "sachet_original" ? "sachet_original" : "frasco_original",
    producto: txt(d.producto),
    lote: txt(d.lote),
    cantidad: num(d.cantidad),
    fecha: aFecha(d.fecha),
    dia: txt(d.dia),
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
  return addDoc(colDespachos(), { ...input, fecha: serverTimestamp(), dia: diaLima() });
}

/** Edita los datos del despacho; conserva su fecha original. */
export function actualizarDespacho(id: string, input: DespachoInput) {
  return updateDoc(doc(colDespachos(), id), { ...input });
}

export function eliminarDespacho(id: string) {
  return deleteDoc(doc(colDespachos(), id));
}
