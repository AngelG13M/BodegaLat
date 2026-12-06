"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Campo, InputCantidad } from "@/components/ui/Campos";
import { TipoBadge } from "@/components/ui/Elementos";
import { formatNumero, mensajeError, parseCantidad } from "@/lib/utils";
import { registrarAvance } from "@/services/produccion";
import type { Tarea } from "@/types";

/** Registrar la cantidad hecha hoy de una tarea. */
export function AvanceModal({ tarea, onCerrar }: { tarea: Tarea; onCerrar: () => void }) {
  const restante = tarea.cantidadTotal - tarea.cantidadHecha;
  const [cantidad, setCantidad] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    const n = parseCantidad(cantidad);
    if (n === null) return setError("Ingresa una cantidad mayor a 0.");
    if (n > restante) return setError(`No puede superar el restante (${formatNumero(restante)}).`);

    setGuardando(true);
    try {
      const completa = await registrarAvance(tarea.id, n);
      toast.success(
        completa
          ? `¡${tarea.producto} completado! 🎉`
          : `Avance registrado: ${formatNumero(n)}. Restan ${formatNumero(restante - n)}.`,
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
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          guardar();
        }}
      >
        <div className="rounded-2xl bg-brand-50 p-4">
          <p className="text-lg font-extrabold text-slate-800">{tarea.producto}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <TipoBadge tipo={tarea.tipo} />
            {tarea.lote && <span>Lote {tarea.lote}</span>}
            <span>· {tarea.responsable}</span>
          </div>
          <p className="mt-3 text-slate-600">
            Restante: <strong className="text-2xl text-brand-700">{formatNumero(restante)}</strong>
          </p>
        </div>

        <Campo label="Cantidad hecha" htmlFor="avance" error={error}>
          <InputCantidad
            id="avance"
            autoFocus
            value={cantidad}
            max={restante}
            invalido={Boolean(error)}
            onChange={(e) => {
              setCantidad(e.target.value);
              setError(null);
            }}
            placeholder="0"
            className="h-16 text-center text-3xl"
          />
        </Campo>

        <Button
          type="button"
          variante="secundario"
          bloque
          onClick={() => {
            setCantidad(String(restante));
            setError(null);
          }}
        >
          Usar todo el restante ({formatNumero(restante)})
        </Button>
        <p className="text-center text-sm text-slate-500">
          Se guardará como finalizado con la fecha de hoy.
        </p>
      </form>
    </Modal>
  );
}
