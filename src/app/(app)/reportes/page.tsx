"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ClipboardList, Download, Truck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Campo, Input } from "@/components/ui/Campos";
import { Card, TituloPagina } from "@/components/ui/Elementos";
import { atajosRango, describirRango, diaLima, esDiaValido } from "@/lib/dates";
import { exportarDespacho, exportarProduccion } from "@/lib/excel";
import { cn, formatNumero, mensajeError } from "@/lib/utils";
import { obtenerAvances } from "@/services/produccion";
import { obtenerDespachos } from "@/services/despachos";
import type { RangoDias } from "@/types";

const ATAJOS: { label: string; rango: () => RangoDias }[] = [
  { label: "Hoy", rango: atajosRango.hoy },
  { label: "Esta semana", rango: atajosRango.semana },
  { label: "Este mes", rango: atajosRango.mes },
];

type Modulo = "produccion" | "despacho";

export default function ReportesPage() {
  const [rango, setRango] = useState<RangoDias>(atajosRango.hoy);
  const [generando, setGenerando] = useState<Modulo | null>(null);

  const rangoValido =
    esDiaValido(rango.desde) && esDiaValido(rango.hasta) && rango.desde <= rango.hasta;

  const exportar = async (modulo: Modulo) => {
    if (!rangoValido) {
      toast.error("Revisa las fechas: 'Desde' debe ser anterior o igual a 'Hasta'.");
      return;
    }
    setGenerando(modulo);
    try {
      if (modulo === "produccion") {
        const datos = await obtenerAvances(rango);
        if (datos.length === 0) return void toast.info("No hay producción finalizada en ese rango.");
        await exportarProduccion(datos, rango);
        toast.success(`Excel de producción descargado (${formatNumero(datos.length)} registros)`);
      } else {
        const datos = await obtenerDespachos(rango);
        if (datos.length === 0) return void toast.info("No hay despachos en ese rango.");
        await exportarDespacho(datos, rango);
        toast.success(`Excel de despacho descargado (${formatNumero(datos.length)} registros)`);
      }
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setGenerando(null);
    }
  };

  return (
    <div className="space-y-3">
      <TituloPagina titulo="Reportes" subtitulo="Descarga en Excel los registros finalizados." />

      <Card className="space-y-3 p-3">
        <div className="flex flex-wrap gap-2">
          {ATAJOS.map((a) => {
            const r = a.rango();
            const activo = r.desde === rango.desde && r.hasta === rango.hasta;
            return (
              <button
                key={a.label}
                type="button"
                onClick={() => setRango(r)}
                className={cn(
                  "h-9 sm:h-8 rounded-full px-3 text-sm font-semibold transition",
                  activo ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-700 hover:bg-brand-100",
                )}
              >
                {a.label}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Campo label="Desde" htmlFor="desde">
            <Input
              id="desde"
              type="date"
              value={rango.desde}
              max={diaLima()}
              onChange={(e) => setRango((r) => ({ ...r, desde: e.target.value }))}
            />
          </Campo>
          <Campo label="Hasta" htmlFor="hasta">
            <Input
              id="hasta"
              type="date"
              value={rango.hasta}
              max={diaLima()}
              onChange={(e) => setRango((r) => ({ ...r, hasta: e.target.value }))}
            />
          </Campo>
        </div>
        <p className={cn("text-sm", rangoValido ? "text-slate-500" : "font-medium text-red-600")}>
          {rangoValido ? `Periodo: ${describirRango(rango)}` : "La fecha 'Desde' debe ser anterior o igual a 'Hasta'."}
        </p>
      </Card>

      <div className="grid gap-2 sm:grid-cols-2">
        <BotonReporte
          icono={<ClipboardList size={22} />}
          titulo="Excel Producción"
          detalle="Fecha, Tipo, Producto, Lote, Unid. por caja, Cajas, Saldo, Totales, Responsable"
          cargando={generando === "produccion"}
          deshabilitado={generando !== null}
          onClick={() => exportar("produccion")}
        />
        <BotonReporte
          icono={<Truck size={22} />}
          titulo="Excel Despacho"
          detalle="Fecha, Tipo, Producto, Lote, Unid. por caja, Cajas, Saldo, Totales"
          cargando={generando === "despacho"}
          deshabilitado={generando !== null}
          onClick={() => exportar("despacho")}
        />
      </div>
      <p className="text-center text-sm text-slate-500">
        Solo se incluyen registros finalizados. Las tareas pendientes no aparecen.
      </p>
    </div>
  );
}

function BotonReporte(props: {
  icono: React.ReactNode;
  titulo: string;
  detalle: string;
  cargando: boolean;
  deshabilitado: boolean;
  onClick: () => void;
}) {
  return (
    <Card className="flex flex-col gap-2 p-3">
      <div className="flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          {props.icono}
        </span>
        <div>
          <p className="text-base font-bold">{props.titulo.replace("Excel ", "")}</p>
          <p className="text-xs text-slate-500">{props.detalle}</p>
        </div>
      </div>
      <Button
        variante="exito"
        tamano="lg"
        bloque
        cargando={props.cargando}
        disabled={props.deshabilitado}
        onClick={props.onClick}
      >
        {!props.cargando && <Download size={17} />} {props.titulo}
      </Button>
    </Card>
  );
}
