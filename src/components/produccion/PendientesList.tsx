"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AvisoError, Cargando, EstadoVacio } from "@/components/ui/Elementos";
import { useConfirmar } from "@/components/providers/ConfirmProvider";
import { usePendientes } from "@/hooks/useDatos";
import { eliminarTarea, registrarAvance } from "@/services/produccion";
import { mensajeError } from "@/lib/utils";
import { cajasPendientes, indicesSaldosPendientes, textoPendiente } from "@/lib/cajas";
import type { Tarea } from "@/types";
import { TareaCard } from "./TareaCard";
import { AvanceModal } from "./AvanceModal";
import { TareaForm } from "./TareaForm";
import { aplicarFiltros, type Filtros } from "./FiltrosProduccion";

export function PendientesList({ filtros }: { filtros: Filtros }) {
  const { data, cargando, error } = usePendientes();
  const confirmar = useConfirmar();
  const [avance, setAvance] = useState<Tarea | null>(null);
  const [editando, setEditando] = useState<Tarea | null>(null);

  if (error) return <AvisoError mensaje={error} />;
  if (cargando || !data) return <Cargando />;

  const tareas = aplicarFiltros(data, filtros);
  const hayFiltros = Boolean(filtros.responsable || filtros.tipo);

  const completarTodo = async (t: Tarea) => {
    const ok = await confirmar({
      titulo: "Completar todo",
      mensaje: (
        <>
          Se registrará <strong>{textoPendiente(t)}</strong> de <strong>{t.producto}</strong> como
          terminado hoy.
        </>
      ),
      textoConfirmar: "Completar",
    });
    if (!ok) return;
    try {
      await registrarAvance(t.id, {
        cajas: cajasPendientes(t),
        saldos: indicesSaldosPendientes(t),
      });
      toast.success(`¡${t.producto} completado! 🎉`);
    } catch (err) {
      toast.error(mensajeError(err));
    }
  };

  const eliminar = async (t: Tarea) => {
    const ok = await confirmar({
      titulo: "Eliminar tarea",
      mensaje: (
        <>
          ¿Eliminar la tarea de <strong>{t.producto}</strong>?
          {(t.cajasHechas > 0 || t.saldosHechos.some(Boolean)) && <> Los avances ya registrados se conservan.</>}
        </>
      ),
      textoConfirmar: "Eliminar",
      peligro: true,
    });
    if (!ok) return;
    try {
      await eliminarTarea(t.id);
      toast.success("Tarea eliminada");
    } catch (err) {
      toast.error(mensajeError(err));
    }
  };

  return (
    <>
      {tareas.length === 0 ? (
        hayFiltros ? (
          <EstadoVacio emoji="🔍" titulo="Sin resultados" texto="Ninguna tarea pendiente coincide con los filtros." />
        ) : (
          <EstadoVacio emoji="🎉" titulo="No hay pendientes hoy" texto="Crea una nueva tarea cuando llegue trabajo." />
        )
      ) : (
        <div className="space-y-2">
          {tareas.map((t) => (
            <TareaCard
              key={t.id}
              tarea={t}
              onAvance={() => setAvance(t)}
              onCompletar={() => completarTodo(t)}
              onEditar={() => setEditando(t)}
              onEliminar={() => eliminar(t)}
            />
          ))}
        </div>
      )}
      {avance && <AvanceModal tarea={avance} onCerrar={() => setAvance(null)} />}
      {editando && <TareaForm tarea={editando} onCerrar={() => setEditando(null)} />}
    </>
  );
}
