/**
 * Cantidades en CAJAS.
 *   totalCajas    = cajas + saldos.length
 *   totalUnidades = unidadesPorCaja * cajas + suma(saldos)
 * Cada saldo es una caja incompleta.
 */
import type { Cantidad, CantidadConTotales, Tarea } from "@/types";
import { formatNumero } from "./utils";

export const MAX_UNIDADES_POR_CAJA = 100_000;
export const MAX_CAJAS = 10_000;
/** Máximo de cajas de saldo por registro (igual que en firestore.rules). */
export const MAX_SALDOS = 50;
/** Opciones rápidas del selector de cajas: x1 … x20. */
export const CAJAS_RAPIDAS = 20;

export function sumaSaldos(saldos: number[]): number {
  return saldos.reduce((s, n) => s + n, 0);
}

export function totalCajas(c: Cantidad): number {
  return c.cajas + c.saldos.length;
}

export function totalUnidades(c: Cantidad): number {
  return c.unidadesPorCaja * c.cajas + sumaSaldos(c.saldos);
}

export function conTotales(c: Cantidad): CantidadConTotales {
  return {
    unidadesPorCaja: c.unidadesPorCaja,
    cajas: c.cajas,
    saldos: [...c.saldos],
    totalCajas: totalCajas(c),
    totalUnidades: totalUnidades(c),
  };
}

export function textoCajas(n: number): string {
  return `${formatNumero(n)} ${n === 1 ? "caja" : "cajas"}`;
}

/** "60 + 45" */
export function textoSaldos(saldos: number[]): string {
  return saldos.map(formatNumero).join(" + ");
}

/** "2 × 150 + 60 + 45" · "60 + 45" · "3 × 150" */
export function desglose(c: Cantidad): string {
  const partes: string[] = [];
  if (c.cajas > 0) partes.push(`${formatNumero(c.cajas)} × ${formatNumero(c.unidadesPorCaja)}`);
  partes.push(...c.saldos.map(formatNumero));
  return partes.join(" + ") || "0";
}

/** "4 cajas · 405 unidades (2 × 150 + 60 + 45)" */
export function resumenCantidad(c: Cantidad): string {
  return `${textoCajas(totalCajas(c))} · ${formatNumero(totalUnidades(c))} unidades (${desglose(c)})`;
}

/** "2 × 150 + 60 + 45 = 405 unid. (4 cajas)" */
export function resumenLinea(c: Cantidad): string {
  return `${desglose(c)} = ${formatNumero(totalUnidades(c))} unid. (${textoCajas(totalCajas(c))})`;
}

// --- Progreso de tareas ---

export function cajasPendientes(t: Tarea): number {
  return Math.max(0, t.cajas - t.cajasHechas);
}

/** Índices de los saldos que faltan terminar. */
export function indicesSaldosPendientes(t: Pick<Tarea, "saldos" | "saldosHechos">): number[] {
  return t.saldos.flatMap((_, i) => (t.saldosHechos[i] ? [] : [i]));
}

export function saldosPendientes(t: Tarea): number[] {
  return indicesSaldosPendientes(t).map((i) => t.saldos[i]);
}

export function unidadesHechas(t: Tarea): number {
  const saldos = t.saldos.reduce((s, n, i) => s + (t.saldosHechos[i] ? n : 0), 0);
  return t.unidadesPorCaja * Math.min(t.cajasHechas, t.cajas) + saldos;
}

export function estaCompleta(
  t: Pick<Tarea, "cajas" | "cajasHechas" | "saldos" | "saldosHechos">,
): boolean {
  return t.cajasHechas >= t.cajas && t.saldos.every((_, i) => t.saldosHechos[i] === true);
}

/** Lo que falta, como cantidad. */
export function cantidadPendiente(t: Tarea): Cantidad {
  return { unidadesPorCaja: t.unidadesPorCaja, cajas: cajasPendientes(t), saldos: saldosPendientes(t) };
}

/** "1 caja de 150 + saldos 60, 45" · "saldo 60" · "3 cajas de 150" */
export function textoPendiente(t: Tarea): string {
  const p = cantidadPendiente(t);
  const partes: string[] = [];
  if (p.cajas > 0) partes.push(`${textoCajas(p.cajas)} de ${formatNumero(p.unidadesPorCaja)}`);
  if (p.saldos.length === 1) partes.push(`saldo ${formatNumero(p.saldos[0])}`);
  else if (p.saldos.length > 1) partes.push(`saldos ${p.saldos.map(formatNumero).join(", ")}`);
  return partes.join(" + ") || "nada";
}

// --- Formulario ---

export interface CantidadTexto {
  unidadesPorCaja: string;
  cajas: string;
  saldos: string[];
}

export interface ErroresCantidad {
  unidadesPorCaja?: string;
  cajas?: string;
  /** Error por índice de saldo. */
  saldos?: Record<number, string>;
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
        saldos: c.saldos.map(String),
      }
    : { unidadesPorCaja: "", cajas: "1", saldos: [] };
}

/** Interpreta lo escrito sin validar (para el resumen en vivo). Ignora saldos incompletos. */
export function leerCantidad(v: CantidadTexto): Cantidad | null {
  const upc = entero(v.unidadesPorCaja);
  const cajas = entero(v.cajas) ?? 0;
  if (upc === null || Number.isNaN(upc) || upc <= 0 || Number.isNaN(cajas)) return null;
  const saldos = v.saldos
    .map(entero)
    .filter((n): n is number => n !== null && !Number.isNaN(n) && n > 0);
  return { unidadesPorCaja: upc, cajas, saldos };
}

export function validarCantidad(
  v: CantidadTexto,
  minimos: { cajas?: number } = {},
): { cantidad: Cantidad | null; errores: ErroresCantidad } {
  const e: ErroresCantidad = {};
  const upc = entero(v.unidadesPorCaja);
  const cajas = entero(v.cajas) ?? 0;
  const upcOk = upc !== null && !Number.isNaN(upc) && upc > 0;

  if (upc === null) e.unidadesPorCaja = "Escribe cuántas unidades lleva cada caja.";
  else if (!upcOk) e.unidadesPorCaja = "Debe ser un número entero mayor a 0.";
  else if (upc > MAX_UNIDADES_POR_CAJA) e.unidadesPorCaja = "El número es demasiado grande.";

  if (Number.isNaN(cajas)) e.cajas = "Debe ser un número entero (0 o más).";
  else if (cajas > MAX_CAJAS) e.cajas = "Son demasiadas cajas.";
  else if (minimos.cajas && cajas < minimos.cajas)
    e.cajas = `No puede ser menor a las cajas ya hechas (${minimos.cajas}).`;

  const saldos: number[] = [];
  const erroresSaldos: Record<number, string> = {};
  v.saldos.forEach((texto, i) => {
    const n = entero(texto);
    if (n === null) erroresSaldos[i] = "Escribe las unidades o quita este saldo.";
    else if (Number.isNaN(n) || n <= 0) erroresSaldos[i] = "Debe ser un número entero mayor a 0.";
    else if (upcOk && n >= (upc as number))
      erroresSaldos[i] = "Es una caja incompleta: debe ser menor que las unidades por caja.";
    else saldos.push(n);
  });
  if (Object.keys(erroresSaldos).length > 0) e.saldos = erroresSaldos;
  if (v.saldos.length > MAX_SALDOS) e.general = `Máximo ${MAX_SALDOS} cajas de saldo.`;

  if (!e.cajas && !e.saldos && !e.general && cajas === 0 && v.saldos.length === 0)
    e.general = "Debe haber al menos 1 caja llena o 1 saldo.";

  const ok = Object.keys(e).length === 0;
  return {
    cantidad: ok ? { unidadesPorCaja: upc as number, cajas, saldos } : null,
    errores: e,
  };
}
