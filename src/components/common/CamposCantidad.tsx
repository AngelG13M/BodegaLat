"use client";

import { useEffect, useRef } from "react";
import { Package, Plus, X } from "lucide-react";
import { Campo, InputCantidad } from "@/components/ui/Campos";
import { Button, IconButton } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  MAX_SALDOS,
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

/** Unidades por caja + Cajas + Saldos (varias cajas incompletas), con resumen en vivo. */
export function CamposCantidad({
  idBase,
  numero,
  valor,
  onCambio,
  errores,
  ayudaCajas,
}: CamposCantidadProps) {
  const c = leerCantidad(valor);
  const hayCantidad = c !== null && (c.cajas > 0 || c.saldos.length > 0);

  // Enfocar el campo recién agregado.
  const enfocarUltimo = useRef(false);
  const listaRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!enfocarUltimo.current) return;
    enfocarUltimo.current = false;
    const inputs = listaRef.current?.querySelectorAll<HTMLInputElement>("input");
    inputs?.[inputs.length - 1]?.focus();
  }, [valor.saldos.length]);

  const cambiarSaldo = (i: number, texto: string) =>
    onCambio({ ...valor, saldos: valor.saldos.map((s, j) => (j === i ? texto : s)) });
  const quitarSaldo = (i: number) =>
    onCambio({ ...valor, saldos: valor.saldos.filter((_, j) => j !== i) });
  const agregarSaldo = () => {
    enfocarUltimo.current = true;
    onCambio({ ...valor, saldos: [...valor.saldos, ""] });
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
      <Campo
        label={`${numero}. Unidades por caja`}
        htmlFor={`${idBase}-upc`}
        error={errores.unidadesPorCaja}
      >
        <InputCantidad
          id={`${idBase}-upc`}
          value={valor.unidadesPorCaja}
          invalido={Boolean(errores.unidadesPorCaja)}
          onChange={(e) => onCambio({ ...valor, unidadesPorCaja: e.target.value })}
          placeholder="Ej: 150"
        />
      </Campo>

      <Campo
        label={`${numero + 1}. Cajas llenas`}
        htmlFor={`${idBase}-cajas`}
        error={errores.cajas}
        ayuda={ayudaCajas}
      >
        <SelectorCajas
          id={`${idBase}-cajas`}
          valor={valor.cajas}
          onCambio={(v) => onCambio({ ...valor, cajas: v })}
          invalido={Boolean(errores.cajas)}
        />
      </Campo>

      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold text-slate-700">
          {numero + 2}. Saldos
          <span className="ml-1 font-normal text-slate-400">(cajas incompletas, opcional)</span>
        </p>

        <div ref={listaRef} className="space-y-2">
          {valor.saldos.map((s, i) => {
            const error = errores.saldos?.[i];
            return (
              <div key={i}>
                <div className="flex items-center gap-2">
                  <span className="w-20 shrink-0 text-sm font-medium text-slate-500">
                    Saldo {i + 1}
                  </span>
                  <InputCantidad
                    aria-label={`Unidades del saldo ${i + 1}`}
                    value={s}
                    invalido={Boolean(error)}
                    onChange={(e) => cambiarSaldo(i, e.target.value)}
                    placeholder="Unidades"
                  />
                  <IconButton
                    label={`Quitar saldo ${i + 1}`}
                    tono="peligro"
                    onClick={() => quitarSaldo(i)}
                  >
                    <X size={17} />
                  </IconButton>
                </div>
                {error && <p className="mt-1 pl-[5.5rem] text-sm font-medium text-red-600">{error}</p>}
              </div>
            );
          })}
        </div>

        {valor.saldos.length < MAX_SALDOS && (
          <Button type="button" variante="secundario" bloque onClick={agregarSaldo}>
            <Plus size={17} /> Agregar saldo
          </Button>
        )}
      </div>

      <div
        aria-live="polite"
        className={cn(
          "flex items-center gap-2 rounded-xl px-3 py-2",
          errores.general
            ? "bg-red-50 text-red-700"
            : hayCantidad
              ? "bg-brand-50 text-brand-900"
              : "bg-slate-50 text-slate-500",
        )}
      >
        <Package size={18} className="shrink-0" />
        <p className="text-sm font-semibold">
          {errores.general ??
            (hayCantidad && c ? resumenCantidad(c) : "Completa unidades por caja y cajas.")}
        </p>
      </div>
    </div>
  );
}
