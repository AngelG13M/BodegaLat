import { Timestamp, type DocumentData, type QueryDocumentSnapshot } from "firebase/firestore";

export function aFecha(valor: unknown): Date | null {
  return valor instanceof Timestamp ? valor.toDate() : null;
}

export function txt(valor: unknown): string {
  return typeof valor === "string" ? valor : "";
}

export function num(valor: unknown): number {
  return typeof valor === "number" && Number.isFinite(valor) ? valor : 0;
}

export type Snap = QueryDocumentSnapshot<DocumentData>;

/** Orden descendente por fecha; las fechas pendientes (null) van primero. */
export function porFechaDesc<T extends { fecha: Date | null }>(a: T, b: T): number {
  return (b.fecha?.getTime() ?? Infinity) - (a.fecha?.getTime() ?? Infinity);
}

export function porFechaAsc<T extends { fecha: Date | null }>(a: T, b: T): number {
  return (a.fecha?.getTime() ?? Infinity) - (b.fecha?.getTime() ?? Infinity);
}
