import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

const fmtNumero = new Intl.NumberFormat("es-PE");

export function formatNumero(n: number): string {
  return fmtNumero.format(n);
}

/** Normaliza nombres: sin espacios extra y en mayúsculas. */
export function normalizarNombre(texto: string): string {
  return texto.trim().replace(/\s+/g, " ").toUpperCase();
}

/** Para búsquedas: minúsculas, sin tildes ni signos. */
export function textoBusqueda(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** Convierte el texto de un input numérico en entero positivo, o null. */
export function parseCantidad(valor: string): number | null {
  if (!/^\d+$/.test(valor.trim())) return null;
  const n = Number(valor);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

/** Agrupa registros por `dia` (descendente) con totales de cajas y unidades por día. */
export function agruparPorDia<T extends { dia: string; totalCajas: number; totalUnidades: number }>(
  registros: T[],
): { dia: string; cajas: number; unidades: number; items: T[] }[] {
  const mapa = new Map<string, T[]>();
  for (const r of registros) {
    const lista = mapa.get(r.dia);
    if (lista) lista.push(r);
    else mapa.set(r.dia, [r]);
  }
  return Array.from(mapa.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([dia, items]) => ({
      dia,
      items,
      cajas: items.reduce((s, i) => s + i.totalCajas, 0),
      unidades: items.reduce((s, i) => s + i.totalUnidades, 0),
    }));
}

export function mensajeError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  if (code.includes("permission-denied"))
    return "Sin permiso en la base de datos. Revisa las reglas de Firestore.";
  if (code.includes("unavailable")) return "Sin conexión. Inténtalo de nuevo.";
  if (code.includes("admin-restricted-operation") || code.includes("operation-not-allowed"))
    return "Activa el acceso Anónimo en Firebase Authentication.";
  if (err instanceof Error && err.message) return err.message;
  return "Ocurrió un error inesperado.";
}
