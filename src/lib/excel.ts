/**
 * Exportación a Excel en el navegador (SheetJS con estilos: xlsx-js-style).
 * Encabezados en negrita, fila de total y nombre de archivo con el rango.
 */
import type { Avance, CantidadConTotales, Despacho, RangoDias } from "@/types";
import { diaCompacto, formatDia } from "./dates";
import { tipoLabel } from "./constants";
import { sumaSaldos, textoSaldos } from "./cajas";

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
  /** Columnas que se suman en la fila TOTAL. */
  colsSuma: number[];
  anchos: number[];
  archivo: string;
}): Promise<void> {
  const XLSX = await import("xlsx-js-style");
  const { hoja, encabezados, filas, colsSuma, anchos, archivo } = opciones;

  const sumar = (c: number) => filas.reduce((s, f) => s + Number(f[c] ?? 0), 0);
  const filaTotal: Celda[] = encabezados.map((_, i) =>
    i === 0 ? "TOTAL" : colsSuma.includes(i) ? sumar(i) : "",
  );

  const ws = XLSX.utils.aoa_to_sheet([encabezados, ...filas, filaTotal]);

  // Estilos de encabezado
  encabezados.forEach((_, c) => {
    const ref = XLSX.utils.encode_cell({ r: 0, c });
    ws[ref].s = ESTILO_ENCABEZADO;
  });

  // Fila de total: fórmulas SUM (con valor calculado) y negrita
  const filaTotalIdx = filas.length + 1;
  encabezados.forEach((_, c) => {
    const ref = XLSX.utils.encode_cell({ r: filaTotalIdx, c });
    ws[ref] = ws[ref] ?? { t: "s", v: "" };
    ws[ref].s = ESTILO_TOTAL;
  });
  if (filas.length > 0) {
    for (const c of colsSuma) {
      const ref = XLSX.utils.encode_cell({ r: filaTotalIdx, c });
      const letra = XLSX.utils.encode_col(c);
      ws[ref] = {
        t: "n",
        v: sumar(c),
        f: `SUM(${letra}2:${letra}${filas.length + 1})`,
        s: ESTILO_TOTAL,
      };
    }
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

const COLUMNAS_CANTIDAD = [
  "Unid. por caja",
  "Cajas",
  "Saldos",
  "Total saldo",
  "Total cajas",
  "Total unidades",
];
/** Índices (dentro de la fila) de Cajas, Total saldo, Total cajas y Total unidades. */
const SUMAS = [5, 7, 8, 9];

function columnasCantidad(c: CantidadConTotales): Celda[] {
  return [
    c.unidadesPorCaja,
    c.cajas,
    textoSaldos(c.saldos),
    sumaSaldos(c.saldos),
    c.totalCajas,
    c.totalUnidades,
  ];
}

export function exportarProduccion(avances: Avance[], rango: RangoDias) {
  return generarExcel({
    hoja: "Producción",
    encabezados: ["Fecha", "Tipo", "Producto", "Lote", ...COLUMNAS_CANTIDAD, "Responsable"],
    filas: avances.map((a) => [
      formatDia(a.dia),
      tipoLabel(a.tipo),
      a.producto,
      a.lote,
      ...columnasCantidad(a),
      a.responsable,
    ]),
    colsSuma: SUMAS,
    anchos: [12, 17, 26, 14, 14, 8, 16, 12, 12, 15, 22],
    archivo: nombreArchivo("Produccion", rango),
  });
}

export function exportarDespacho(despachos: Despacho[], rango: RangoDias) {
  return generarExcel({
    hoja: "Despacho",
    encabezados: ["Fecha", "Tipo", "Producto", "Lote", ...COLUMNAS_CANTIDAD],
    filas: despachos.map((d) => [
      formatDia(d.dia),
      tipoLabel(d.tipo),
      d.producto,
      d.lote,
      ...columnasCantidad(d),
    ]),
    colsSuma: SUMAS,
    anchos: [12, 17, 26, 14, 14, 8, 16, 12, 12, 15],
    archivo: nombreArchivo("Despacho", rango),
  });
}
