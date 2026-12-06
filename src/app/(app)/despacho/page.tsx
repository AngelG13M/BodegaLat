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
import type { Despacho, RangoDias } from "@/types";

export default function DespachoPage() {
  const [rango, setRango] = useState<RangoDias>(() => atajosRango.ultimosDias(7));
  const [formulario, setFormulario] = useState<Despacho | "nuevo" | null>(null);
  const { data, cargando, error } = useDespachos(rango);
  const confirmar = useConfirmar();

  const grupos = agruparPorDia(data ?? []);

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
    <div className="space-y-4">
      <Button tamano="lg" bloque onClick={() => setFormulario("nuevo")}>
        <Plus size={24} /> Nuevo despacho
      </Button>

      <SelectorDias rango={rango} onCambio={setRango} />

      {error ? (
        <AvisoError mensaje={error} />
      ) : cargando ? (
        <Cargando />
      ) : grupos.length === 0 ? (
        <EstadoVacio
          emoji="🚚"
          titulo="Sin despachos"
          texto={`No hay despachos registrados para ${describirRango(rango)}.`}
        />
      ) : (
        grupos.map((g) => (
          <GrupoDia key={g.dia} dia={g.dia} cajas={g.cajas} unidades={g.unidades}>
            {g.items.map((d) => (
              <div key={d.id} className="flex items-center gap-2 py-3 pl-4 pr-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-bold text-slate-800">{d.producto}</p>
                  <p className="text-[15px] font-semibold text-brand-700">{resumenLinea(d)}</p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
                    <TipoBadge tipo={d.tipo} />
                    {d.lote && (
                      <span className="inline-flex items-center gap-1">
                        <Tag size={13} /> {d.lote}
                      </span>
                    )}
                    {d.fecha && (
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} /> {formatHora(d.fecha)}
                      </span>
                    )}
                  </div>
                </div>
                <IconButton label="Editar despacho" onClick={() => setFormulario(d)}>
                  <Pencil size={18} />
                </IconButton>
                <IconButton label="Eliminar despacho" tono="peligro" onClick={() => eliminar(d)}>
                  <Trash2 size={18} />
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
