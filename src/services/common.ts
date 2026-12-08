import { Timestamp, type DocumentData, type QueryDocumentSnapshot } from "firebase/firestore";
import { conTotales } from "@/lib/cajas";
import type { CantidadConTotales, Inventario } from "@/types";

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

/** Marca de inventario. Sin el campo (registros antiguos) = pendiente de subir. */
export function leerInventario(d: DocumentData): Inventario {
  const subido = d.subidoInventario === true;
  return {
    subidoInventario: subido,
    subidoInventarioFecha: subido ? aFecha(d.subidoInventarioFecha) : null,
    subidoInventarioPor: subido ? txt(d.subidoInventarioPor) : "",
  };
}

/**
 * Lee los saldos de un documento. Admite el formato anterior con un solo
 * "saldo" numérico: saldos = [saldo] si es > 0, o [] si es 0.
 */
export function leerSaldos(d: DocumentData): number[] {
  if (Array.isArray(d.saldos)) {
    return d.saldos.filter((n: unknown): n is number => typeof n === "number" && n > 0);
  }
  const saldo = num(d.saldo);
  return saldo > 0 ? [saldo] : [];
}

/**
 * Lee la cantidad en cajas de un avance o despacho.
 * Registros con solo "cantidad": unidadesPorCaja = cantidad, cajas = 1, sin saldos.
 */
export function leerCantidadDoc(d: DocumentData): CantidadConTotales & { legado: boolean } {
  if (typeof d.unidadesPorCaja !== "number") {
    const cantidad = num(d.cantidad);
    return { ...conTotales({ unidadesPorCaja: cantidad, cajas: 1, saldos: [] }), legado: true };
  }
  return {
    ...conTotales({
      unidadesPorCaja: num(d.unidadesPorCaja),
      cajas: num(d.cajas),
      saldos: leerSaldos(d),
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
