/**
 * Exportación a Excel en el navegador (SheetJS con estilos: xlsx-js-style).
 * Encabezados en negrita, fila de total y nombre de archivo con el rango.
 */
import type { Avance, Despacho, RangoDias } from "@/types";
import { diaCompacto, formatDia } from "./dates";
import { tipoLabel } from "./constants";

type Celda = string | number;

const BORDE = { style: "thin", color: { rgb: "D3EAFF" } } as const;
const ESTILO_ENCABEZADO = {
  font: { bold: true, color: { rgb: "FFFFFF" } },
  fill: { patternType: "solid", fgColor: { rgb: "3B9EFF" } },
  alignment: { horizontal: "center", vertical: "center" },
  border: { top: BORDE, bottom: BORDE, left: BORDE, right: BORDE },
};
const ESTILO_TOTAL = {
  font: { bold: true },
  fill: { patternType: "solid", fgColor: { rgb: "E8F4FF" } },
  border: { top: { style: "medium", color: { rgb: "3B9EFF" } } },
};

async function generarExcel(opciones: {
  hoja: string;
  encabezados: string[];
  filas: Celda[][];
  /** Índice de la columna Cantidad. */
  colCantidad: number;
  anchos: number[];
  archivo: string;
}): Promise<void> {
  const XLSX = await import("xlsx-js-style");
  const { hoja, encabezados, filas, colCantidad, anchos, archivo } = opciones;

  const total = filas.reduce((s, f) => s + Number(f[colCantidad] ?? 0), 0);
  const filaTotal: Celda[] = encabezados.map((_, i) =>
    i === 0 ? "TOTAL" : i === colCantidad ? total : "",
  );

  const ws = XLSX.utils.aoa_to_sheet([encabezados, ...filas, filaTotal]);

  // Estilos de encabezado
  encabezados.forEach((_, c) => {
    const ref = XLSX.utils.encode_cell({ r: 0, c });
    ws[ref].s = ESTILO_ENCABEZADO;
  });

  // Fila de total: fórmula SUM (con valor calculado) y negrita
  const filaTotalIdx = filas.length + 1;
  const letraCant = XLSX.utils.encode_col(colCantidad);
  encabezados.forEach((_, c) => {
    const ref = XLSX.utils.encode_cell({ r: filaTotalIdx, c });
    ws[ref] = ws[ref] ?? { t: "s", v: "" };
    ws[ref].s = ESTILO_TOTAL;
  });
  if (filas.length > 0) {
    const ref = XLSX.utils.encode_cell({ r: filaTotalIdx, c: colCantidad });
    ws[ref] = {
      t: "n",
      v: total,
      f: `SUM(${letraCant}2:${letraCant}${filas.length + 1})`,
      s: ESTILO_TOTAL,
    };
  }

  ws["!cols"] = anchos.map((wch) => ({ wch }));
  ws["!rows"] = [{ hpt: 22 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, hoja);
  XLSX.writeFile(wb, archivo);
}

function nombreArchivo(modulo: "Produccion" | "Despacho", { desde, hasta }: RangoDias) {
  return `BodegaLat_${modulo}_${diaCompacto(desde)}-${diaCompacto(hasta)}.xlsx`;
}

export function exportarProduccion(avances: Avance[], rango: RangoDias) {
  return generarExcel({
    hoja: "Producción",
    encabezados: ["Fecha", "Tipo", "Producto", "Lote", "Cantidad", "Responsable"],
    filas: avances.map((a) => [
      formatDia(a.dia),
      tipoLabel(a.tipo),
      a.producto,
      a.lote,
      a.cantidad,
      a.responsable,
    ]),
    colCantidad: 4,
    anchos: [12, 17, 26, 14, 11, 22],
    archivo: nombreArchivo("Produccion", rango),
  });
}

export function exportarDespacho(despachos: Despacho[], rango: RangoDias) {
  return generarExcel({
    hoja: "Despacho",
    encabezados: ["Fecha", "Tipo", "Producto", "Lote", "Cantidad"],
    filas: despachos.map((d) => [
      formatDia(d.dia),
      tipoLabel(d.tipo),
      d.producto,
      d.lote,
      d.cantidad,
    ]),
    colCantidad: 4,
    anchos: [12, 17, 26, 14, 11],
    archivo: nombreArchivo("Despacho", rango),
  });
}
