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
    <article className="card p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 space-y-1.5">
          <h3 className="break-words text-xl font-extrabold text-slate-800">{tarea.producto}</h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
            <TipoBadge tipo={tarea.tipo} />
            {tarea.lote && (
              <span className="inline-flex items-center gap-1">
                <Tag size={14} /> Lote {tarea.lote}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <User size={14} /> {tarea.responsable}
            </span>
          </div>
        </div>
        <div className="-mr-2 -mt-1 flex">
          <IconButton label="Editar tarea" onClick={onEditar}>
            <Pencil size={18} />
          </IconButton>
          <IconButton label="Eliminar tarea" tono="peligro" onClick={onEliminar}>
            <Trash2 size={18} />
          </IconButton>
        </div>
      </div>

      <div className="mt-3 rounded-2xl bg-brand-50 px-4 py-3">
        <p className="flex items-start gap-2 text-lg font-extrabold leading-snug text-brand-800">
          <Package size={20} className="mt-1 shrink-0" />
          <span>Pendiente: {textoPendiente(tarea)}</span>
        </p>
        <p className="mt-1 text-sm text-slate-600">
          Pedido: {desglose(tarea)} = {formatNumero(total)} unid.
        </p>
      </div>

      <div className="mt-3 space-y-1">
        <BarraProgreso valor={hechas} total={total} />
        <p className="text-sm text-slate-500">
          Hecho: <strong className="text-slate-700">{formatNumero(hechas)}</strong> de{" "}
          {formatNumero(total)} unidades
        </p>
      </div>

      <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
        <Button onClick={onAvance} tamano="lg">
          <Plus size={20} /> Registrar avance
        </Button>
        <Button onClick={onCompletar} tamano="lg" variante="secundario" aria-label="Completar todo">
          <CheckCheck size={20} />
          <span className="hidden sm:inline">Completar todo</span>
          <span className="sm:hidden">Todo</span>
        </Button>
      </div>
    </article>
  );
}
