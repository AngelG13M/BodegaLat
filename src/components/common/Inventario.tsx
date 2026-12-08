"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Loader2 } from "lucide-react";
import { useConfirmar } from "@/components/providers/ConfirmProvider";
import { formatFechaHoraCorta } from "@/lib/dates";
import { leerUsuario } from "@/lib/usuario";
import { cn, mensajeError } from "@/lib/utils";
import {
  marcarInventario,
  type ColeccionInventario,
  type FiltroInventario as Filtro,
} from "@/services/inventario";
import type { Inventario } from "@/types";

/** Texto de la etiqueta: "✅ Subido el 07/12 20:59" / "⏳ Pendiente de subir". */
export function textoInventario(i: Inventario): string {
  if (!i.subidoInventario) return "⏳ Pendiente de subir";
  return i.subidoInventarioFecha
    ? `✅ Subido el ${formatFechaHoraCorta(i.subidoInventarioFecha)}`
    : "✅ Subido";
}

/** Casilla "Subido a inventario" con su etiqueta. Desmarcar pide confirmación. */
export function CheckInventario({
  coleccion,
  id,
  item,
}: {
  coleccion: ColeccionInventario;
  id: string;
  item: Inventario;
}) {
  const confirmar = useConfirmar();
  const [guardando, setGuardando] = useState(false);
  const subido = item.subidoInventario;

  const cambiar = async () => {
    if (subido) {
      const ok = await confirmar({
        titulo: "Quitar check de inventario",
        mensaje: "¿Seguro que quieres quitar el check? Volverá a quedar pendiente de subir.",
        textoConfirmar: "Quitar check",
        peligro: true,
      });
      if (!ok) return;
    }
    setGuardando(true);
    try {
      await marcarInventario(coleccion, id, !subido, leerUsuario());
      toast.success(subido ? "Check de inventario quitado" : "Marcado como subido a inventario");
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const titulo =
    subido && item.subidoInventarioPor ? `Subido por ${item.subidoInventarioPor}` : undefined;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={subido}
      aria-label="Subido a inventario"
      title={titulo}
      disabled={guardando}
      onClick={cambiar}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg border pl-2 pr-2.5 text-sm font-semibold sm:h-8 sm:pl-1.5 sm:pr-2 sm:text-xs transition disabled:opacity-60",
        subido
          ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
          : "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
      )}
    >
      <span
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
          subido ? "border-emerald-500 bg-emerald-500 text-white" : "border-amber-400 bg-white",
        )}
      >
        {guardando ? (
          <Loader2 size={11} className="animate-spin" />
        ) : (
          subido && <Check size={12} strokeWidth={3.5} />
        )}
      </span>
      {textoInventario(item)}
    </button>
  );
}

const OPCIONES: { valor: Filtro; label: string }[] = [
  { valor: "todos", label: "Todos" },
  { valor: "pendientes", label: "Pendientes de subir" },
  { valor: "subidos", label: "Subidos" },
];

/** Contador de pendientes + filtro Todos / Pendientes de subir / Subidos. */
export function FiltroInventario({
  valor,
  onCambio,
  pendientes,
}: {
  valor: Filtro;
  onCambio: (f: Filtro) => void;
  /** Registros pendientes de subir en el periodo mostrado. */
  pendientes: number | null;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-lg bg-brand-50 p-0.5" role="radiogroup" aria-label="Filtro de inventario">
        {OPCIONES.map((o) => (
          <button
            key={o.valor}
            type="button"
            role="radio"
            aria-checked={valor === o.valor}
            onClick={() => onCambio(o.valor)}
            className={cn(
              "h-9 rounded-md px-2.5 text-sm font-semibold sm:h-8 sm:text-xs transition",
              valor === o.valor ? "bg-white text-brand-700 shadow-soft" : "text-slate-500 hover:text-brand-700",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      {pendientes !== null && (
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-bold",
            pendientes > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800",
          )}
        >
          {pendientes > 0
            ? `${pendientes} ${pendientes === 1 ? "pendiente" : "pendientes"} de subir a inventario`
            : "Todo subido a inventario ✅"}
        </span>
      )}
    </div>
  );
}
