"use client";

import { useRef, useState } from "react";
import { Desplegable, type OpcionDesplegable } from "@/components/ui/Desplegable";
import { InputCantidad } from "@/components/ui/Campos";
import { CAJAS_RAPIDAS } from "@/lib/cajas";

const OTRO = "otro";

interface SelectorCajasProps {
  id?: string;
  /** Número de cajas como texto ("" = vacío). */
  valor: string;
  onCambio: (valor: string) => void;
  /** Máximo permitido (p. ej. cajas pendientes). */
  max?: number;
  /** Ofrecer "x0" (solo saldo). */
  permitirCero?: boolean;
  invalido?: boolean;
}

/** Selector x1, x2 … x20, con opción de escribir otro número. */
export function SelectorCajas({
  id,
  valor,
  onCambio,
  max,
  permitirCero = true,
  invalido,
}: SelectorCajasProps) {
  const tope = Math.min(CAJAS_RAPIDAS, max ?? CAJAS_RAPIDAS);
  const hayOtro = max === undefined || max > CAJAS_RAPIDAS;
  const esRapido = (v: string) =>
    /^\d+$/.test(v) && Number(v) <= tope && (permitirCero || Number(v) > 0);

  const [eligioOtro, setModoOtro] = useState(false);
  // También se pasa a "otro" si el valor llega desde fuera y no está entre las opciones.
  const modoOtro = eligioOtro || (valor !== "" && !esRapido(valor));
  const inputRef = useRef<HTMLInputElement>(null);

  const opciones: OpcionDesplegable<string>[] = [];
  if (permitirCero) opciones.push({ valor: "0", label: "x0 · solo saldo" });
  for (let i = 1; i <= tope; i++) opciones.push({ valor: String(i), label: `x${i}` });
  if (hayOtro) opciones.push({ valor: OTRO, label: "Otro número…" });

  return (
    <div className={modoOtro ? "grid grid-cols-2 gap-2" : undefined}>
      <Desplegable
        id={id}
        valor={modoOtro ? OTRO : valor}
        opciones={opciones}
        placeholder="Elegir…"
        invalido={invalido}
        onCambio={(v) => {
          if (v === OTRO) {
            setModoOtro(true);
            onCambio(valor !== "" && Number(valor) > tope ? valor : "");
            setTimeout(() => inputRef.current?.focus(), 50);
          } else {
            setModoOtro(false);
            onCambio(v);
          }
        }}
      />
      {modoOtro && (
        <InputCantidad
          ref={inputRef}
          aria-label="Número de cajas"
          value={valor}
          min={0}
          max={max}
          invalido={invalido}
          onChange={(e) => onCambio(e.target.value)}
          placeholder="Cajas"
        />
      )}
    </div>
  );
}
