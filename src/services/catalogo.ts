/** Productos y responsables. */
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Producto, Responsable, Tipo } from "@/types";
import { TIPO_VALUES } from "@/lib/constants";
import { txt, type Snap } from "./common";

const colProductos = () => collection(db(), "productos");
const colResponsables = () => collection(db(), "responsables");

const porNombre = <T extends { nombre: string }>(a: T, b: T) =>
  a.nombre.localeCompare(b.nombre, "es", { numeric: true });

function aProducto(s: Snap): Producto {
  const d = s.data();
  const tipo = TIPO_VALUES.includes(d.tipo) ? (d.tipo as Tipo) : "frasco_original";
  return { id: s.id, tipo, nombre: txt(d.nombre), activo: d.activo !== false };
}

function aResponsable(s: Snap): Responsable {
  const d = s.data();
  return { id: s.id, nombre: txt(d.nombre), activo: d.activo !== false };
}

// --- Productos ---

export function escucharProductos(
  onData: (productos: Producto[]) => void,
  onError: (err: Error) => void,
): () => void {
  return onSnapshot(
    colProductos(),
    (snap) => onData(snap.docs.map(aProducto).sort(porNombre)),
    onError,
  );
}

export function crearProducto(tipo: Tipo, nombre: string) {
  return addDoc(colProductos(), { tipo, nombre, activo: true });
}

export function renombrarProducto(id: string, nombre: string) {
  return updateDoc(doc(colProductos(), id), { nombre });
}

export function eliminarProducto(id: string) {
  return deleteDoc(doc(colProductos(), id));
}

// --- Responsables ---

export function escucharResponsables(
  onData: (responsables: Responsable[]) => void,
  onError: (err: Error) => void,
): () => void {
  return onSnapshot(
    colResponsables(),
    (snap) => onData(snap.docs.map(aResponsable).sort(porNombre)),
    onError,
  );
}

export function crearResponsable(nombre: string) {
  return addDoc(colResponsables(), { nombre, activo: true });
}

export function renombrarResponsable(id: string, nombre: string) {
  return updateDoc(doc(colResponsables(), id), { nombre });
}

export function cambiarEstadoResponsable(id: string, activo: boolean) {
  return updateDoc(doc(colResponsables(), id), { activo });
}
