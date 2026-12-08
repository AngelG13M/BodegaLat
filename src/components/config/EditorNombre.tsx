"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { IconButton } from "@/components/ui/Button";

/** Edición en línea de un nombre (Enter guarda, Esc cancela). */
export function EditorNombre({
  inicial,
  onGuardar,
  onCancelar,
}: {
  inicial: string;
  onGuardar: (nombre: string) => Promise<boolean>;
  onCancelar: () => void;
}) {
  const [valor, setValor] = useState(inicial);
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    setGuardando(true);
    const ok = await onGuardar(valor);
    setGuardando(false);
    if (ok) onCancelar();
  };

  return (
    <form
      className="flex flex-1 items-center gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        guardar();
      }}
    >
      <input
        autoFocus
        value={valor}
        maxLength={60}
        onChange={(e) => setValor(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onCancelar()}
        className="input py-2"
        aria-label="Nuevo nombre"
        disabled={guardando}
      />
      <IconButton label="Guardar" type="submit" disabled={guardando} className="text-emerald-600">
        <Check size={17} />
      </IconButton>
      <IconButton label="Cancelar" onClick={onCancelar}>
        <X size={17} />
      </IconButton>
    </form>
  );
}

export function Interruptor({
  activo,
  onCambio,
  label,
}: {
  activo: boolean;
  onCambio: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={label}
      onClick={() => onCambio(!activo)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition ${activo ? "bg-emerald-500" : "bg-slate-300"}`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${activo ? "left-7" : "left-1"}`}
      />
    </button>
  );
}
