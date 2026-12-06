import { Timestamp, type DocumentData, type QueryDocumentSnapshot } from "firebase/firestore";
import { conTotales } from "@/lib/cajas";
import type { CantidadConTotales } from "@/types";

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

/**
 * Lee la cantidad en cajas de un avance o despacho.
 * Registros antiguos (solo "cantidad"): unidadesPorCaja = cantidad, cajas = 1, saldo = 0.
 */
export function leerCantidadDoc(d: DocumentData): CantidadConTotales & { legado: boolean } {
  if (typeof d.unidadesPorCaja !== "number") {
    const cantidad = num(d.cantidad);
    return { ...conTotales({ unidadesPorCaja: cantidad, cajas: 1, saldo: 0 }), legado: true };
  }
  return {
    ...conTotales({
      unidadesPorCaja: num(d.unidadesPorCaja),
      cajas: num(d.cajas),
      saldo: num(d.saldo),
    }),
    legado: false,
  };
}

/** Orden descendente por fecha; las fechas pendientes (null) van primero. */
export function porFechaDesc<T extends { fecha: Date | null }>(a: T, b: T): number {
  return (b.fecha?.getTime() ?? Infinity) - (a.fecha?.getTime() ?? Infinity);
}

export function porFechaAsc<T extends { fecha: Date | null }>(a: T, b: T): number {
  return (a.fecha?.getTime() ?? Infinity) - (b.fecha?.getTime() ?? Infinity);
}
