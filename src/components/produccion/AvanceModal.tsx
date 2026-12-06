"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Package } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Campo } from "@/components/ui/Campos";
import { TipoBadge } from "@/components/ui/Elementos";
import { SelectorCajas } from "@/components/common/SelectorCajas";
import { cn, formatNumero, mensajeError } from "@/lib/utils";
import {
  cajasPendientes,
  resumenCantidad,
  saldoPendiente,
  textoCajas,
  textoPendiente,
} from "@/lib/cajas";
import { registrarAvance } from "@/services/produccion";
import type { Tarea } from "@/types";

/** Registrar las cajas terminadas hoy de una tarea. */
export function AvanceModal({ tarea, onCerrar }: { tarea: Tarea; onCerrar: () => void }) {
  const pendientes = cajasPendientes(tarea);
  const haySaldo = saldoPendiente(tarea);
  const [cajas, setCajas] = useState(pendientes > 0 ? "" : "0");
  const [terminoSaldo, setTerminoSaldo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const n = /^\d+$/.test(cajas.trim()) ? Number(cajas) : null;
  const cantidadAhora =
    n !== null
      ? { unidadesPorCaja: tarea.unidadesPorCaja, cajas: n, saldo: terminoSaldo ? tarea.saldo : 0 }
      : null;
  const hayAlgo = cantidadAhora !== null && (cantidadAhora.cajas > 0 || cantidadAhora.saldo > 0);

  const guardar = async () => {
    if (n === null) return setError("Elige cuántas cajas terminaste.");
    if (n > pendientes) return setError(`No puede superar las cajas pendientes (${pendientes}).`);
    if (n === 0 && !terminoSaldo) return setError("Indica al menos 1 caja o la caja de saldo.");

    setGuardando(true);
    try {
      const completa = await registrarAvance(tarea.id, { cajas: n, terminoSaldo });
      toast.success(
        completa
          ? `¡${tarea.producto} completado! 🎉`
          : `Avance registrado: ${cantidadAhora ? resumenCantidad(cantidadAhora) : ""}`,
      );
      onCerrar();
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      titulo="Registrar avance"
      pie={
        <div className="grid grid-cols-2 gap-3">
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={guardar} cargando={guardando}>
            Guardar
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="rounded-2xl bg-brand-50 p-4">
          <p className="text-lg font-extrabold text-slate-800">{tarea.producto}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <TipoBadge tipo={tarea.tipo} />
            {tarea.lote && <span>Lote {tarea.lote}</span>}
            <span>· {tarea.responsable}</span>
          </div>
          <p className="mt-3 text-slate-700">
            Pendiente: <strong className="text-brand-700">{textoPendiente(tarea)}</strong>
          </p>
        </div>

        {pendientes > 0 && (
          <Campo
            label="Cajas llenas terminadas"
            htmlFor="avance-cajas"
            ayuda={`Máximo ${textoCajas(pendientes)} de ${formatNumero(tarea.unidadesPorCaja)}.`}
          >
            <SelectorCajas
              id="avance-cajas"
              valor={cajas}
              max={pendientes}
              permitirCero={haySaldo}
              invalido={Boolean(error)}
              onCambio={(v) => {
                setCajas(v);
                setError(null);
              }}
            />
          </Campo>
        )}

        {haySaldo && (
          <button
            type="button"
            role="checkbox"
            aria-checked={terminoSaldo}
            onClick={() => {
              setTerminoSaldo((v) => !v);
              setError(null);
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition",
              terminoSaldo
                ? "border-brand-500 bg-brand-50 text-brand-900"
                : "border-slate-200 bg-white text-slate-700",
            )}
          >
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2",
                terminoSaldo ? "border-brand-500 bg-brand-500 text-white" : "border-slate-300",
              )}
            >
              {terminoSaldo && <Check size={18} strokeWidth={3} />}
            </span>
            <span className="text-base font-semibold">
              Terminó la caja de saldo ({formatNumero(tarea.saldo)})
            </span>
          </button>
        )}

        {error && <p className="text-sm font-medium text-red-600">{error}</p>}

        <div
          className={cn(
            "flex items-center gap-3 rounded-2xl px-4 py-3",
            hayAlgo ? "bg-brand-50 text-brand-900" : "bg-slate-50 text-slate-500",
          )}
        >
          <Package size={22} className="shrink-0" />
          <p className="text-[15px] font-semibold">
            {hayAlgo && cantidadAhora ? resumenCantidad(cantidadAhora) : "Elige lo terminado."}
          </p>
        </div>

        <Button
          type="button"
          variante="secundario"
          bloque
          onClick={() => {
            setCajas(String(pendientes));
            setTerminoSaldo(haySaldo);
            setError(null);
          }}
        >
          Marcar todo lo pendiente
        </Button>
        <p className="text-center text-sm text-slate-500">
          Se guardará como finalizado con la fecha de hoy.
        </p>
      </div>
    </Modal>
  );
}
