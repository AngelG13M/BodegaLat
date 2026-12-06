/**
 * Cantidades en CAJAS.
 *   totalCajas    = cajas + (saldo > 0 ? 1 : 0)
 *   totalUnidades = unidadesPorCaja * cajas + saldo
 */
import type { Cantidad, CantidadConTotales, Tarea } from "@/types";
import { formatNumero } from "./utils";

export const MAX_UNIDADES_POR_CAJA = 100_000;
export const MAX_CAJAS = 10_000;
/** Opciones rápidas del selector de cajas: x1 … x20. */
export const CAJAS_RAPIDAS = 20;

export function totalCajas(c: Cantidad): number {
  return c.cajas + (c.saldo > 0 ? 1 : 0);
}

export function totalUnidades(c: Cantidad): number {
  return c.unidadesPorCaja * c.cajas + c.saldo;
}

export function conTotales(c: Cantidad): CantidadConTotales {
  return {
    unidadesPorCaja: c.unidadesPorCaja,
    cajas: c.cajas,
    saldo: c.saldo,
    totalCajas: totalCajas(c),
    totalUnidades: totalUnidades(c),
  };
}

export function textoCajas(n: number): string {
  return `${formatNumero(n)} ${n === 1 ? "caja" : "cajas"}`;
}

/** "2 × 150 + saldo 60" · "saldo 60" · "3 × 150" */
export function desglose(c: Cantidad): string {
  const partes: string[] = [];
  if (c.cajas > 0) partes.push(`${formatNumero(c.cajas)} × ${formatNumero(c.unidadesPorCaja)}`);
  if (c.saldo > 0) partes.push(`saldo ${formatNumero(c.saldo)}`);
  return partes.join(" + ") || "0";
}

/** "3 cajas · 360 unidades (2 × 150 + saldo 60)" */
export function resumenCantidad(c: Cantidad): string {
  return `${textoCajas(totalCajas(c))} · ${formatNumero(totalUnidades(c))} unidades (${desglose(c)})`;
}

/** "2 × 150 + saldo 60 = 360 unid. (3 cajas)" */
export function resumenLinea(c: Cantidad): string {
  return `${desglose(c)} = ${formatNumero(totalUnidades(c))} unid. (${textoCajas(totalCajas(c))})`;
}

// --- Progreso de tareas ---

export function cajasPendientes(t: Tarea): number {
  return Math.max(0, t.cajas - t.cajasHechas);
}

export function saldoPendiente(t: Tarea): boolean {
  return t.saldo > 0 && !t.saldoHecho;
}

export function unidadesHechas(t: Tarea): number {
  return t.unidadesPorCaja * Math.min(t.cajasHechas, t.cajas) + (t.saldoHecho ? t.saldo : 0);
}

export function estaCompleta(c: Cantidad & { cajasHechas: number; saldoHecho: boolean }): boolean {
  return c.cajasHechas >= c.cajas && (c.saldo === 0 || c.saldoHecho);
}

/** Lo que falta, como cantidad: cajas pendientes + saldo si no se terminó. */
export function cantidadPendiente(t: Tarea): Cantidad {
  return {
    unidadesPorCaja: t.unidadesPorCaja,
    cajas: cajasPendientes(t),
    saldo: saldoPendiente(t) ? t.saldo : 0,
  };
}

/** "1 caja de 150 + saldo 60" · "saldo 60" · "3 cajas de 150" */
export function textoPendiente(t: Tarea): string {
  const p = cantidadPendiente(t);
  const partes: string[] = [];
  if (p.cajas > 0) partes.push(`${textoCajas(p.cajas)} de ${formatNumero(p.unidadesPorCaja)}`);
  if (p.saldo > 0) partes.push(`saldo ${formatNumero(p.saldo)}`);
  return partes.join(" + ") || "nada";
}

// --- Formulario ---

export interface CantidadTexto {
  unidadesPorCaja: string;
  cajas: string;
  saldo: string;
}

export interface ErroresCantidad {
  unidadesPorCaja?: string;
  cajas?: string;
  saldo?: string;
  general?: string;
}

function entero(v: string): number | null {
  const t = v.trim();
  if (t === "") return null;
  if (!/^\d+$/.test(t)) return NaN;
  const n = Number(t);
  return Number.isSafeInteger(n) ? n : NaN;
}

export function cantidadATexto(c?: Cantidad): CantidadTexto {
  return c
    ? {
        unidadesPorCaja: String(c.unidadesPorCaja),
        cajas: String(c.cajas),
        saldo: c.saldo > 0 ? String(c.saldo) : "",
      }
    : { unidadesPorCaja: "", cajas: "1", saldo: "" };
}

/** Interpreta lo escrito sin validar (para el resumen en vivo). */
export function leerCantidad(v: CantidadTexto): Cantidad | null {
  const upc = entero(v.unidadesPorCaja);
  const cajas = entero(v.cajas) ?? 0;
  const saldo = entero(v.saldo) ?? 0;
  if (upc === null || Number.isNaN(upc) || upc <= 0) return null;
  if (Number.isNaN(cajas) || Number.isNaN(saldo)) return null;
  return { unidadesPorCaja: upc, cajas, saldo };
}

export function validarCantidad(
  v: CantidadTexto,
  minimos: { cajas?: number } = {},
): { cantidad: Cantidad | null; errores: ErroresCantidad } {
  const e: ErroresCantidad = {};
  const upc = entero(v.unidadesPorCaja);
  const cajas = entero(v.cajas) ?? 0;
  const saldo = entero(v.saldo) ?? 0;

  if (upc === null) e.unidadesPorCaja = "Escribe cuántas unidades lleva cada caja.";
  else if (Number.isNaN(upc) || upc <= 0) e.unidadesPorCaja = "Debe ser un número entero mayor a 0.";
  else if (upc > MAX_UNIDADES_POR_CAJA) e.unidadesPorCaja = "El número es demasiado grande.";

  if (Number.isNaN(cajas)) e.cajas = "Debe ser un número entero (0 o más).";
  else if (cajas > MAX_CAJAS) e.cajas = "Son demasiadas cajas.";
  else if (minimos.cajas && cajas < minimos.cajas)
    e.cajas = `No puede ser menor a las cajas ya hechas (${minimos.cajas}).`;

  if (Number.isNaN(saldo)) e.saldo = "Debe ser un número entero (0 o más).";
  else if (upc && !Number.isNaN(upc) && saldo >= upc)
    e.saldo = "El saldo es una caja incompleta: debe ser menor que las unidades por caja.";

  if (!e.cajas && !e.saldo && cajas === 0 && saldo === 0)
    e.general = "Debe haber al menos 1 caja o un saldo.";

  const ok = Object.keys(e).length === 0;
  return {
    cantidad: ok ? { unidadesPorCaja: upc as number, cajas, saldo } : null,
    errores: e,
  };
}
