"use client";

import { Package } from "lucide-react";
import { Campo, InputCantidad } from "@/components/ui/Campos";
import { cn } from "@/lib/utils";
import {
  leerCantidad,
  resumenCantidad,
  type CantidadTexto,
  type ErroresCantidad,
} from "@/lib/cajas";
import { SelectorCajas } from "./SelectorCajas";

interface CamposCantidadProps {
  /** Prefijo para los id de los campos. */
  idBase: string;
  /** Número del primer campo (para "4. Unidades por caja"). */
  numero: number;
  valor: CantidadTexto;
  onCambio: (v: CantidadTexto) => void;
  errores: ErroresCantidad;
  /** Ayuda bajo el campo Cajas (p. ej. cajas ya hechas). */
  ayudaCajas?: string;
}

/** Unidades por caja + Cajas + Saldo, con resumen en vivo. */
export function CamposCantidad({
  idBase,
  numero,
  valor,
  onCambio,
  errores,
  ayudaCajas,
}: CamposCantidadProps) {
  const set = (campo: keyof CantidadTexto) => (v: string) => onCambio({ ...valor, [campo]: v });
  const c = leerCantidad(valor);
  const hayCantidad = c !== null && (c.cajas > 0 || c.saldo > 0);

  return (
    <div className="space-y-4">
      <Campo
        label={`${numero}. Unidades por caja`}
        htmlFor={`${idBase}-upc`}
        error={errores.unidadesPorCaja}
      >
        <InputCantidad
          id={`${idBase}-upc`}
          value={valor.unidadesPorCaja}
          invalido={Boolean(errores.unidadesPorCaja)}
          onChange={(e) => set("unidadesPorCaja")(e.target.value)}
          placeholder="Ej: 150"
        />
      </Campo>

      <Campo
          label={`${numero + 1}. Cajas`}
          htmlFor={`${idBase}-cajas`}
          error={errores.cajas}
          ayuda={ayudaCajas}
        >
          <SelectorCajas
            id={`${idBase}-cajas`}
            valor={valor.cajas}
            onCambio={set("cajas")}
            invalido={Boolean(errores.cajas)}
          />
        </Campo>
        <Campo
          label={`${numero + 2}. Saldo`}
          htmlFor={`${idBase}-saldo`}
          error={errores.saldo}
          ayuda="Unidades de una caja incompleta (si hay)."
          opcional
        >
          <InputCantidad
            id={`${idBase}-saldo`}
            value={valor.saldo}
            min={0}
            invalido={Boolean(errores.saldo)}
            onChange={(e) => set("saldo")(e.target.value)}
            placeholder="0"
          />
        </Campo>

      <div
        aria-live="polite"
        className={cn(
          "flex items-center gap-3 rounded-2xl px-4 py-3",
          errores.general
            ? "bg-red-50 text-red-700"
            : hayCantidad
              ? "bg-brand-50 text-brand-900"
              : "bg-slate-50 text-slate-500",
        )}
      >
        <Package size={22} className="shrink-0" />
        <p className="text-[15px] font-semibold">
          {errores.general ??
            (hayCantidad && c ? resumenCantidad(c) : "Completa unidades por caja y cajas.")}
        </p>
      </div>
    </div>
  );
}
