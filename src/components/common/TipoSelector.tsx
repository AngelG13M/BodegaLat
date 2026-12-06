import { PillBottle, Tablets } from "lucide-react";
import { cn } from "@/lib/utils";
import { tipoInfo } from "@/lib/constants";
import type { Tipo } from "@/types";

interface TipoSelectorProps<T extends Tipo> {
  tipos: T[];
  valor: T | null;
  onCambio: (tipo: T) => void;
}

/** Botones grandes para elegir el tipo de producto. */
export function TipoSelector<T extends Tipo>({ tipos, valor, onCambio }: TipoSelectorProps<T>) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {tipos.map((tipo) => {
        const info = tipoInfo(tipo);
        const Icono = info.envase === "frasco" ? PillBottle : Tablets;
        const activo = valor === tipo;
        return (
          <button
            key={tipo}
            type="button"
            onClick={() => onCambio(tipo)}
            aria-pressed={activo}
            className={cn(
              "flex min-h-[64px] items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left transition",
              activo
                ? "border-brand-500 bg-brand-50 text-brand-800"
                : "border-slate-200 bg-white text-slate-600 hover:border-brand-200",
            )}
          >
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                activo ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-500",
              )}
            >
              <Icono size={20} />
            </span>
            <span className="text-[15px] font-semibold leading-tight">{info.label}</span>
          </button>
        );
      })}
    </div>
  );
}
