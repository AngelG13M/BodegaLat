import { CheckCheck, Pencil, Plus, Tag, Trash2, User } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { BarraProgreso, TipoBadge } from "@/components/ui/Elementos";
import { formatNumero } from "@/lib/utils";
import type { Tarea } from "@/types";

interface TareaCardProps {
  tarea: Tarea;
  onAvance: () => void;
  onCompletar: () => void;
  onEditar: () => void;
  onEliminar: () => void;
}

function Dato({ label, valor, destacado }: { label: string; valor: number; destacado?: boolean }) {
  return (
    <div className={destacado ? "rounded-xl bg-brand-50 py-2" : "py-2"}>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className={destacado ? "text-xl font-extrabold text-brand-700" : "text-xl font-bold text-slate-700"}>
        {formatNumero(valor)}
      </p>
    </div>
  );
}

export function TareaCard({ tarea, onAvance, onCompletar, onEditar, onEliminar }: TareaCardProps) {
  const restante = tarea.cantidadTotal - tarea.cantidadHecha;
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

      <div className="mt-3 grid grid-cols-3 text-center">
        <Dato label="Total" valor={tarea.cantidadTotal} />
        <Dato label="Hecho" valor={tarea.cantidadHecha} />
        <Dato label="Restante" valor={restante} destacado />
      </div>

      <div className="mt-3">
        <BarraProgreso valor={tarea.cantidadHecha} total={tarea.cantidadTotal} />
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
