"use client";

import { useCallback, useEffect, useState } from "react";
import { Delete } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PIN_LENGTH } from "@/lib/constants";

interface PinPadProps {
  titulo?: string;
  /** Devuelve true si el PIN es correcto. */
  onCompleto: (pin: string) => boolean;
}

const TECLAS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "borrar"] as const;

/** Teclado numérico grande para ingresar el PIN (también acepta el teclado del PC). */
export function PinPad({ titulo = "Ingresa tu PIN", onCompleto }: PinPadProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  const presionar = useCallback((tecla: string) => {
    setError(false);
    setPin((actual) => {
      if (tecla === "borrar") return actual.slice(0, -1);
      if (actual.length >= PIN_LENGTH) return actual;
      return actual + tecla;
    });
  }, []);

  useEffect(() => {
    if (pin.length !== PIN_LENGTH) return;
    const t = setTimeout(() => {
      if (!onCompleto(pin)) {
        setError(true);
        toast.error("PIN incorrecto");
        if ("vibrate" in navigator) navigator.vibrate?.(200);
      }
      setPin("");
    }, 120);
    return () => clearTimeout(t);
  }, [pin, onCompleto]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) presionar(e.key);
      else if (e.key === "Backspace") presionar("borrar");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presionar]);

  return (
    <div className="w-full max-w-xs">
      <p className="mb-5 text-center text-lg font-semibold text-slate-700">{titulo}</p>
      <div
        className={cn("mb-8 flex justify-center gap-4", error && "animate-shake")}
        aria-live="polite"
        aria-label={`${pin.length} de ${PIN_LENGTH} dígitos`}
      >
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <span
            key={i}
            className={cn(
              "h-5 w-5 rounded-full border-2 transition",
              error
                ? "border-red-400 bg-red-400"
                : i < pin.length
                  ? "scale-110 border-brand-500 bg-brand-500"
                  : "border-brand-200 bg-white",
            )}
          />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3.5">
        {TECLAS.map((tecla, i) =>
          tecla === "" ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => presionar(tecla)}
              aria-label={tecla === "borrar" ? "Borrar" : tecla}
              className={cn(
                "flex h-[4.5rem] items-center justify-center rounded-2xl text-3xl font-semibold transition active:scale-95",
                tecla === "borrar"
                  ? "text-slate-500 hover:bg-slate-100"
                  : "bg-white text-slate-800 shadow-soft hover:bg-brand-50 active:bg-brand-100",
              )}
            >
              {tecla === "borrar" ? <Delete size={28} /> : tecla}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
