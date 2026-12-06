"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Clock, Tag, Undo2, User } from "lucide-react";
import { IconButton } from "@/components/ui/Button";
import { AvisoError, Cargando, EstadoVacio, TipoBadge } from "@/components/ui/Elementos";
import { SelectorDias } from "@/components/common/SelectorDias";
import { GrupoDia } from "@/components/common/GrupoDia";
import { useConfirmar } from "@/components/providers/ConfirmProvider";
import { useAvances } from "@/hooks/useDatos";
import { anularAvance } from "@/services/produccion";
import { atajosRango, describirRango, formatHora } from "@/lib/dates";
import { agruparPorDia, formatNumero, mensajeError } from "@/lib/utils";
import { desglose, textoCajas } from "@/lib/cajas";
import type { Avance, RangoDias } from "@/types";
import { aplicarFiltros, type Filtros } from "./FiltrosProduccion";

export function FinalizadosList({ filtros }: { filtros: Filtros }) {
  const [rango, setRango] = useState<RangoDias>(() => atajosRango.ultimosDias(7));
  const { data, cargando, error } = useAvances(rango);
  const confirmar = useConfirmar();

  const anular = async (a: Avance) => {
    const ok = await confirmar({
      titulo: "Anular registro",
      mensaje: (
        <>
          Se eliminará este registro de <strong>{a.producto}</strong> ({desglose(a)} ={" "}
          {formatNumero(a.totalUnidades)} unid.)
          {a.legado
            ? ". Es un registro antiguo: la cantidad no se devuelve a la tarea."
            : " y sus cajas volverán a la tarea en Pendientes."}
        </>
      ),
      textoConfirmar: "Anular",
      peligro: true,
    });
    if (!ok) return;
    try {
      await anularAvance(a.id);
      toast.success("Registro anulado");
    } catch (err) {
      toast.error(mensajeError(err));
    }
  };

  const avances = data ? aplicarFiltros(data, filtros) : [];
  const grupos = agruparPorDia(avances);
  const cajasPeriodo = grupos.reduce((s, g) => s + g.cajas, 0);
  const unidadesPeriodo = grupos.reduce((s, g) => s + g.unidades, 0);

  return (
    <div className="space-y-4">
      <SelectorDias rango={rango} onCambio={setRango} />

      {error ? (
        <AvisoError mensaje={error} />
      ) : cargando ? (
        <Cargando />
      ) : grupos.length === 0 ? (
        <EstadoVacio
          emoji="📦"
          titulo="Sin registros finalizados"
          texto={`No hay producción registrada para ${describirRango(rango)}.`}
        />
      ) : (
        <>
          <p className="text-sm text-slate-500">
            {describirRango(rango)} · Total del periodo:{" "}
            <strong className="text-slate-700">
              {textoCajas(cajasPeriodo)} · {formatNumero(unidadesPeriodo)} unidades
            </strong>
          </p>
          {grupos.map((g) => (
            <GrupoDia key={g.dia} dia={g.dia} cajas={g.cajas} unidades={g.unidades}>
              {g.items.map((a) => (
                <div key={a.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-bold text-slate-800">{a.producto}</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                      <TipoBadge tipo={a.tipo} />
                      {a.lote && (
                        <span className="inline-flex items-center gap-1">
                          <Tag size={13} /> {a.lote}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <User size={13} /> {a.responsable}
                      </span>
                      {a.fecha && (
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} /> {formatHora(a.fecha)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-lg font-extrabold leading-tight text-brand-700">
                      {formatNumero(a.totalUnidades)} <span className="text-sm font-bold">unid.</span>
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      {desglose(a)} · {textoCajas(a.totalCajas)}
                    </p>
                  </div>
                  <IconButton label="Anular registro" tono="peligro" onClick={() => anular(a)}>
                    <Undo2 size={18} />
                  </IconButton>
                </div>
              ))}
            </GrupoDia>
          ))}
        </>
      )}
    </div>
  );
}
