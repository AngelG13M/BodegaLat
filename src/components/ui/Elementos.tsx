import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { tipoInfo } from "@/lib/constants";
import type { Tipo } from "@/types";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("card", className)}>{children}</div>;
}

export function TipoBadge({ tipo, className }: { tipo: Tipo; className?: string }) {
  const info = tipoInfo(tipo);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-px text-[11px] font-semibold",
        info.badge,
        className,
      )}
    >
      {info.label}
    </span>
  );
}

export function BarraProgreso({ valor, total }: { valor: number; total: number }) {
  const pct = total > 0 ? Math.min(100, Math.round((valor / total) * 100)) : 0;
  return (
    <div className="flex items-center gap-2">
      <div
        className="h-2 flex-1 overflow-hidden rounded-full bg-brand-50"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-400 to-brand-500 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="w-9 text-right text-xs font-bold text-brand-700">{pct}%</span>
    </div>
  );
}

export function EstadoVacio({
  emoji,
  titulo,
  texto,
  accion,
}: {
  emoji: string;
  titulo: string;
  texto?: string;
  accion?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center px-5 py-8 text-center">
      <span className="mb-2 text-4xl" aria-hidden>
        {emoji}
      </span>
      <p className="text-base font-bold text-slate-700">{titulo}</p>
      {texto && <p className="mt-1 max-w-xs text-sm text-slate-500">{texto}</p>}
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  );
}

export function Cargando({ texto = "Cargando…" }: { texto?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
      <Loader2 className="animate-spin text-brand-500" size={18} />
      {texto}
    </div>
  );
}

export function AvisoError({ mensaje }: { mensaje: string }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
      {mensaje}
    </div>
  );
}

/** Control segmentado (pestañas). */
export function Pestanas<T extends string>({
  opciones,
  valor,
  onCambio,
}: {
  opciones: { valor: T; label: ReactNode }[];
  valor: T;
  onCambio: (v: T) => void;
}) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-0.5 rounded-lg bg-brand-50 p-0.5" role="tablist">
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="tab"
          aria-selected={valor === o.valor}
          onClick={() => onCambio(o.valor)}
          className={cn(
            "flex h-9 sm:h-8 items-center justify-center gap-1.5 rounded-md px-2 text-sm font-semibold transition",
            valor === o.valor
              ? "bg-white text-brand-700 shadow-soft"
              : "text-slate-500 hover:text-brand-700",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Encabezado de página. */
export function TituloPagina({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  return (
    <div className="mb-1">
      <h1 className="text-lg font-extrabold text-slate-800">{titulo}</h1>
      {subtitulo && <p className="text-sm text-slate-500">{subtitulo}</p>}
    </div>
  );
}
