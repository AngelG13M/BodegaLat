import type { Tipo, TipoDespacho } from "@/types";

export interface TipoInfo {
  value: Tipo;
  label: string;
  corto: string;
  envase: "frasco" | "sachet";
  muestra: boolean;
  /** Clases Tailwind para la etiqueta (badge). */
  badge: string;
}

export const TIPOS: TipoInfo[] = [
  {
    value: "frasco_original",
    label: "Frasco original",
    corto: "Frasco orig.",
    envase: "frasco",
    muestra: false,
    badge: "bg-brand-100 text-brand-800",
  },
  {
    value: "frasco_muestra",
    label: "Frasco muestra",
    corto: "Frasco muestra",
    envase: "frasco",
    muestra: true,
    badge: "bg-amber-100 text-amber-800",
  },
  {
    value: "sachet_original",
    label: "Sachet original",
    corto: "Sachet orig.",
    envase: "sachet",
    muestra: false,
    badge: "bg-emerald-100 text-emerald-800",
  },
  {
    value: "sachet_muestra",
    label: "Sachet muestra",
    corto: "Sachet muestra",
    envase: "sachet",
    muestra: true,
    badge: "bg-violet-100 text-violet-800",
  },
];

export const TIPOS_DESPACHO: TipoDespacho[] = ["frasco_original", "sachet_original"];

export const TIPO_VALUES: Tipo[] = TIPOS.map((t) => t.value);

export function tipoInfo(tipo: Tipo): TipoInfo {
  return TIPOS.find((t) => t.value === tipo) ?? TIPOS[0];
}

export function tipoLabel(tipo: Tipo): string {
  return tipoInfo(tipo).label;
}

export const PIN_INICIAL = "1234";
export const PIN_LENGTH = 4;
export const CANTIDAD_MAXIMA = 1_000_000;
