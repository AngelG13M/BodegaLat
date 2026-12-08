import { CheckCheck, Package, Pencil, Plus, Tag, Trash2, User } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { BarraProgreso, TipoBadge } from "@/components/ui/Elementos";
import { formatNumero } from "@/lib/utils";
import { desglose, textoPendiente, totalUnidades, unidadesHechas } from "@/lib/cajas";
import type { Tarea } from "@/types";

interface TareaCardProps {
  tarea: Tarea;
  onAvance: () => void;
  onCompletar: () => void;
  onEditar: () => void;
  onEliminar: () => void;
}

export function TareaCard({ tarea, onAvance, onCompletar, onEditar, onEliminar }: TareaCardProps) {
  const total = totalUnidades(tarea);
  const hechas = unidadesHechas(tarea);
  return (
    <article className="card space-y-2 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <h3 className="break-words text-base font-extrabold leading-tight text-slate-800">
            {tarea.producto}
          </h3>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
            <TipoBadge tipo={tarea.tipo} />
            {tarea.lote && (
              <span className="inline-flex items-center gap-1">
                <Tag size={12} /> Lote {tarea.lote}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <User size={12} /> {tarea.responsable}
            </span>
          </div>
        </div>
        <div className="-mr-1.5 -mt-1 flex">
          <IconButton label="Editar tarea" onClick={onEditar}>
            <Pencil size={16} />
          </IconButton>
          <IconButton label="Eliminar tarea" tono="peligro" onClick={onEliminar}>
            <Trash2 size={16} />
          </IconButton>
        </div>
      </div>

      <div className="rounded-lg bg-brand-50 px-2.5 py-1.5">
        <p className="flex items-start gap-1.5 text-sm font-bold leading-snug text-brand-800">
          <Package size={15} className="mt-0.5 shrink-0" />
          <span>Pendiente: {textoPendiente(tarea)}</span>
        </p>
        <p className="text-xs text-slate-600">
          Pedido: {desglose(tarea)} = {formatNumero(total)} unid. · Hecho: {formatNumero(hechas)}
        </p>
      </div>

      <BarraProgreso valor={hechas} total={total} />

      <div className="grid grid-cols-[1fr_auto] gap-2">
        <Button onClick={onAvance}>
          <Plus size={16} /> Registrar avance
        </Button>
        <Button onClick={onCompletar} variante="secundario" aria-label="Completar todo">
          <CheckCheck size={16} />
          <span className="hidden sm:inline">Completar todo</span>
          <span className="sm:hidden">Todo</span>
        </Button>
      </div>
    </article>
  );
}
