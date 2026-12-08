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
import { CheckInventario, FiltroInventario } from "@/components/common/Inventario";
import { filtrarInventario, type FiltroInventario as FiltroInv } from "@/services/inventario";
import type { Avance, RangoDias } from "@/types";
import { aplicarFiltros, type Filtros } from "./FiltrosProduccion";

export function FinalizadosList({ filtros }: { filtros: Filtros }) {
  const [rango, setRango] = useState<RangoDias>(() => atajosRango.ultimosDias(7));
  const [filtroInv, setFiltroInv] = useState<FiltroInv>("todos");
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

  const filtrados = data ? aplicarFiltros(data, filtros) : [];
  const pendientesInv = data ? filtrados.filter((a) => !a.subidoInventario).length : null;
  const grupos = agruparPorDia(filtrarInventario(filtrados, filtroInv));
  const cajasPeriodo = grupos.reduce((s, g) => s + g.cajas, 0);
  const unidadesPeriodo = grupos.reduce((s, g) => s + g.unidades, 0);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <SelectorDias rango={rango} onCambio={setRango} />
        <FiltroInventario valor={filtroInv} onCambio={setFiltroInv} pendientes={pendientesInv} />
      </div>

      {error ? (
        <AvisoError mensaje={error} />
      ) : cargando ? (
        <Cargando />
      ) : grupos.length === 0 ? (
        <EstadoVacio
          emoji="📦"
          titulo="Sin registros finalizados"
          texto={
            filtroInv === "todos"
              ? `No hay producción registrada para ${describirRango(rango)}.`
              : "Ningún registro coincide con el filtro de inventario."
          }
        />
      ) : (
        <>
          <p className="text-xs text-slate-500">
            {describirRango(rango)} · Total:{" "}
            <strong className="text-slate-700">
              {textoCajas(cajasPeriodo)} · {formatNumero(unidadesPeriodo)} unidades
            </strong>
          </p>
          {grupos.map((g) => (
            <GrupoDia key={g.dia} dia={g.dia} cajas={g.cajas} unidades={g.unidades}>
              {g.items.map((a) => (
                <div key={a.id} className="flex items-start gap-2 px-3 py-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-bold text-slate-800">{a.producto}</p>
                      <p className="shrink-0 text-sm font-extrabold text-brand-700">
                        {formatNumero(a.totalUnidades)} <span className="text-xs font-bold">unid.</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                      <TipoBadge tipo={a.tipo} />
                      <span className="font-semibold text-slate-600">
                        {desglose(a)} · {textoCajas(a.totalCajas)}
                      </span>
                      {a.lote && (
                        <span className="inline-flex items-center gap-1">
                          <Tag size={12} /> {a.lote}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <User size={12} /> {a.responsable}
                      </span>
                      {a.fecha && (
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} /> {formatHora(a.fecha)}
                        </span>
                      )}
                    </div>
                    <CheckInventario coleccion="avances" id={a.id} item={a} />
                  </div>
                  <IconButton label="Anular registro" tono="peligro" onClick={() => anular(a)}>
                    <Undo2 size={16} />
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
