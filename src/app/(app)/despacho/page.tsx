"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Clock, Pencil, Plus, Tag, Trash2 } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { AvisoError, Cargando, EstadoVacio, TipoBadge } from "@/components/ui/Elementos";
import { SelectorDias } from "@/components/common/SelectorDias";
import { GrupoDia } from "@/components/common/GrupoDia";
import { DespachoForm } from "@/components/despacho/DespachoForm";
import { useConfirmar } from "@/components/providers/ConfirmProvider";
import { useDespachos } from "@/hooks/useDatos";
import { eliminarDespacho } from "@/services/despachos";
import { atajosRango, describirRango, formatDia, formatHora } from "@/lib/dates";
import { agruparPorDia, mensajeError } from "@/lib/utils";
import { resumenLinea } from "@/lib/cajas";
import { CheckInventario, FiltroInventario } from "@/components/common/Inventario";
import { filtrarInventario, type FiltroInventario as FiltroInv } from "@/services/inventario";
import type { Despacho, RangoDias } from "@/types";

export default function DespachoPage() {
  const [rango, setRango] = useState<RangoDias>(() => atajosRango.ultimosDias(7));
  const [formulario, setFormulario] = useState<Despacho | "nuevo" | null>(null);
  const [filtroInv, setFiltroInv] = useState<FiltroInv>("todos");
  const { data, cargando, error } = useDespachos(rango);
  const confirmar = useConfirmar();

  const pendientesInv = data ? data.filter((d) => !d.subidoInventario).length : null;
  const grupos = agruparPorDia(filtrarInventario(data ?? [], filtroInv));

  const eliminar = async (d: Despacho) => {
    const ok = await confirmar({
      titulo: "Eliminar despacho",
      mensaje: (
        <>
          ¿Eliminar el despacho de <strong>{d.producto}</strong> ({resumenLinea(d)}) del{" "}
          {formatDia(d.dia)}?
        </>
      ),
      textoConfirmar: "Eliminar",
      peligro: true,
    });
    if (!ok) return;
    try {
      await eliminarDespacho(d.id);
      toast.success("Despacho eliminado");
    } catch (err) {
      toast.error(mensajeError(err));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <SelectorDias rango={rango} onCambio={setRango} />
        <Button onClick={() => setFormulario("nuevo")} className="sm:shrink-0">
          <Plus size={18} /> Nuevo despacho
        </Button>
      </div>
      <FiltroInventario valor={filtroInv} onCambio={setFiltroInv} pendientes={pendientesInv} />

      {error ? (
        <AvisoError mensaje={error} />
      ) : cargando ? (
        <Cargando />
      ) : grupos.length === 0 ? (
        <EstadoVacio
          emoji="🚚"
          titulo="Sin despachos"
          texto={
            filtroInv === "todos"
              ? `No hay despachos registrados para ${describirRango(rango)}.`
              : "Ningún despacho coincide con el filtro de inventario."
          }
        />
      ) : (
        grupos.map((g) => (
          <GrupoDia key={g.dia} dia={g.dia} cajas={g.cajas} unidades={g.unidades}>
            {g.items.map((d) => (
              <div key={d.id} className="flex items-start gap-1 py-2 pl-3 pr-1">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="truncate text-sm font-bold text-slate-800">{d.producto}</p>
                  <p className="text-sm font-semibold text-brand-700">{resumenLinea(d)}</p>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
                    <TipoBadge tipo={d.tipo} />
                    {d.lote && (
                      <span className="inline-flex items-center gap-1">
                        <Tag size={12} /> {d.lote}
                      </span>
                    )}
                    {d.fecha && (
                      <span className="inline-flex items-center gap-1">
                        <Clock size={12} /> {formatHora(d.fecha)}
                      </span>
                    )}
                  </div>
                  <CheckInventario coleccion="despachos" id={d.id} item={d} />
                </div>
                <IconButton label="Editar despacho" onClick={() => setFormulario(d)}>
                  <Pencil size={16} />
                </IconButton>
                <IconButton label="Eliminar despacho" tono="peligro" onClick={() => eliminar(d)}>
                  <Trash2 size={16} />
                </IconButton>
              </div>
            ))}
          </GrupoDia>
        ))
      )}

      {formulario && (
        <DespachoForm
          despacho={formulario === "nuevo" ? undefined : formulario}
          onCerrar={() => setFormulario(null)}
        />
      )}
    </div>
  );
}
