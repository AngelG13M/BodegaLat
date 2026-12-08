/**
 * Utilidades de fecha en zona horaria America/Lima.
 *
 * Los registros guardan `dia` como texto "aaaa-mm-dd" (día en Lima) para
 * agrupar y filtrar por rango sin depender de la zona horaria del dispositivo.
 * En pantalla siempre se muestra dd/mm/aaaa.
 */
import type { RangoDias } from "@/types";

export const TZ = "America/Lima";

const fmtDia = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const fmtHora = new Intl.DateTimeFormat("es-PE", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const fmtFechaHora = new Intl.DateTimeFormat("es-PE", {
  timeZone: TZ,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function partesFechaHora(fecha: Date) {
  const p = Object.fromEntries(fmtFechaHora.formatToParts(fecha).map((x) => [x.type, x.value]));
  return { d: p.day, m: p.month, a: p.year, h: p.hour, min: p.minute };
}

/** "07/12 20:59" (hora de Lima, 24 h). */
export function formatFechaHoraCorta(fecha: Date): string {
  const { d, m, h, min } = partesFechaHora(fecha);
  return `${d}/${m} ${h}:${min}`;
}

/** "07/12/2026 20:59" (hora de Lima, 24 h). */
export function formatFechaHora(fecha: Date): string {
  const { d, m, a, h, min } = partesFechaHora(fecha);
  return `${d}/${m}/${a} ${h}:${min}`;
}

const fmtDiaSemana = new Intl.DateTimeFormat("es-PE", {
  timeZone: "UTC",
  weekday: "long",
});

/** Día actual (o de la fecha dada) en Lima, formato aaaa-mm-dd. */
export function diaLima(fecha: Date = new Date()): string {
  return fmtDia.format(fecha);
}

/** "2026-12-06" -> "06/12/2026" */
export function formatDia(dia: string): string {
  const [a, m, d] = dia.split("-");
  if (!a || !m || !d) return dia;
  return `${d}/${m}/${a}`;
}

/** "2026-12-06" -> "06122026" (para nombres de archivo). */
export function diaCompacto(dia: string): string {
  return formatDia(dia).replaceAll("/", "");
}

/** Hora corta en Lima: "03:45 p. m." */
export function formatHora(fecha: Date | null): string {
  return fecha ? fmtHora.format(fecha) : "";
}

function aUTC(dia: string): Date {
  return new Date(`${dia}T00:00:00Z`);
}

/** Suma (o resta) días a un día aaaa-mm-dd. */
export function sumarDias(dia: string, n: number): string {
  const d = aUTC(dia);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Lunes de la semana del día dado. */
export function inicioSemana(dia: string): string {
  const offset = (aUTC(dia).getUTCDay() + 6) % 7;
  return sumarDias(dia, -offset);
}

export function inicioMes(dia: string): string {
  return `${dia.slice(0, 8)}01`;
}

/** "Hoy", "Ayer" o "Lunes 01/12/2026". */
export function etiquetaDia(dia: string, hoy: string = diaLima()): string {
  if (dia === hoy) return "Hoy";
  if (dia === sumarDias(hoy, -1)) return "Ayer";
  const semana = fmtDiaSemana.format(aUTC(dia));
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)} ${formatDia(dia)}`;
}

export function esDiaValido(dia: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dia) && !Number.isNaN(aUTC(dia).getTime());
}

/** Atajos de rango usados en Reportes y en las listas por día. */
export const atajosRango = {
  hoy(): RangoDias {
    const hoy = diaLima();
    return { desde: hoy, hasta: hoy };
  },
  semana(): RangoDias {
    const hoy = diaLima();
    return { desde: inicioSemana(hoy), hasta: hoy };
  },
  mes(): RangoDias {
    const hoy = diaLima();
    return { desde: inicioMes(hoy), hasta: hoy };
  },
  ultimosDias(n: number): RangoDias {
    const hoy = diaLima();
    return { desde: sumarDias(hoy, -(n - 1)), hasta: hoy };
  },
};

export function describirRango({ desde, hasta }: RangoDias): string {
  return desde === hasta ? formatDia(desde) : `${formatDia(desde)} al ${formatDia(hasta)}`;
}
