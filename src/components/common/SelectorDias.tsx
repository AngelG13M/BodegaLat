"use client";

import { CalendarDays } from "lucide-react";
import { atajosRango, diaLima, esDiaValido } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { RangoDias } from "@/types";

interface SelectorDiasProps {
  rango: RangoDias;
  onCambio: (rango: RangoDias) => void;
}

const ATAJOS = [
  { id: "hoy", label: "Hoy", rango: () => atajosRango.hoy() },
  { id: "7", label: "7 días", rango: () => atajosRango.ultimosDias(7) },
  { id: "30", label: "30 días", rango: () => atajosRango.ultimosDias(30) },
] as const;

/** Atajos (Hoy / 7 días / 30 días) + selector de un día específico. */
export function SelectorDias({ rango, onCambio }: SelectorDiasProps) {
  const unDia = rango.desde === rango.hasta;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ATAJOS.map((a) => {
        const r = a.rango();
        const activo = r.desde === rango.desde && r.hasta === rango.hasta;
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => onCambio(r)}
            className={cn(
              "h-9 sm:h-8 rounded-full px-3 text-sm font-semibold transition",
              activo
                ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                : "bg-white text-slate-600 shadow-soft hover:text-brand-700",
            )}
          >
            {a.label}
          </button>
        );
      })}
      <label
        className={cn(
          "relative flex h-9 sm:h-8 items-center gap-2 rounded-full pl-3 pr-2 text-sm font-semibold shadow-soft",
          unDia && rango.desde !== diaLima() ? "bg-brand-500 text-white" : "bg-white text-slate-600",
        )}
      >
        <CalendarDays size={17} />
        <input
          type="date"
          aria-label="Elegir fecha"
          max={diaLima()}
          value={unDia ? rango.desde : ""}
          onChange={(e) => {
            const dia = e.target.value;
            if (esDiaValido(dia)) onCambio({ desde: dia, hasta: dia });
          }}
          className="w-[8.6rem] bg-transparent outline-none [color-scheme:light]"
        />
      </label>
    </div>
  );
}
