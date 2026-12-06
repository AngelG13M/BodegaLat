"use client";

import { useState } from "react";
import { toast } from "sonner";
import { CalendarDays } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Campo, Input, InputCantidad } from "@/components/ui/Campos";
import { TipoSelector } from "@/components/common/TipoSelector";
import { ProductPicker } from "@/components/common/ProductPicker";
import { CANTIDAD_MAXIMA, TIPOS_DESPACHO } from "@/lib/constants";
import { diaLima, formatDia } from "@/lib/dates";
import { mensajeError, parseCantidad } from "@/lib/utils";
import { actualizarDespacho, crearDespacho } from "@/services/despachos";
import type { Despacho, TipoDespacho } from "@/types";

interface Errores {
  tipo?: string;
  producto?: string;
  cantidad?: string;
}

/** Crear o editar un despacho. La fecha es automática (hoy). */
export function DespachoForm({ despacho, onCerrar }: { despacho?: Despacho; onCerrar: () => void }) {
  const [tipo, setTipo] = useState<TipoDespacho | null>(despacho?.tipo ?? null);
  const [producto, setProducto] = useState(despacho?.producto ?? "");
  const [lote, setLote] = useState(despacho?.lote ?? "");
  const [cantidad, setCantidad] = useState(despacho ? String(despacho.cantidad) : "");
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    const e: Errores = {};
    if (!tipo) e.tipo = "Elige el tipo.";
    if (!producto) e.producto = "Elige un producto.";
    const n = parseCantidad(cantidad);
    if (n === null) e.cantidad = "Ingresa una cantidad mayor a 0.";
    else if (n > CANTIDAD_MAXIMA) e.cantidad = "La cantidad es demasiado grande.";
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    const datos = {
      tipo: tipo as TipoDespacho,
      producto,
      lote: lote.trim(),
      cantidad: n as number,
    };
    setGuardando(true);
    try {
      if (despacho) {
        await actualizarDespacho(despacho.id, datos);
        toast.success("Despacho actualizado");
      } else {
        await crearDespacho(datos);
        toast.success("Despacho registrado");
      }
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
      titulo={despacho ? "Editar despacho" : "Nuevo despacho"}
      pie={
        <div className="grid grid-cols-2 gap-3">
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={guardar} cargando={guardando}>
            {despacho ? "Guardar" : "Registrar"}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-2 rounded-xl bg-brand-50 px-4 py-2.5 text-brand-800">
          <CalendarDays size={18} />
          Fecha: <strong>{formatDia(despacho?.dia || diaLima())}</strong>
        </div>

        <Campo label="1. Tipo" htmlFor="tipo-desp" error={errores.tipo}>
          <TipoSelector
            id="tipo-desp"
            invalido={Boolean(errores.tipo)}
            tipos={TIPOS_DESPACHO}
            valor={tipo}
            onCambio={(t) => {
              if (t !== tipo) setProducto("");
              setTipo(t);
              setErrores((x) => ({ ...x, tipo: undefined }));
            }}
          />
        </Campo>

        <Campo label="2. Producto" htmlFor="prod-desp" error={errores.producto}>
          <ProductPicker
            id="prod-desp"
            tipo={tipo}
            valor={producto}
            invalido={Boolean(errores.producto)}
            onCambio={(p) => {
              setProducto(p);
              setErrores((x) => ({ ...x, producto: undefined }));
            }}
          />
        </Campo>

        <Campo label="3. Lote" htmlFor="lote-desp" opcional>
          <Input
            id="lote-desp"
            value={lote}
            maxLength={40}
            onChange={(e) => setLote(e.target.value)}
            placeholder="Ej: L2412"
            autoComplete="off"
          />
        </Campo>

        <Campo label="4. Cantidad" htmlFor="cant-desp" error={errores.cantidad}>
          <InputCantidad
            id="cant-desp"
            value={cantidad}
            invalido={Boolean(errores.cantidad)}
            onChange={(e) => setCantidad(e.target.value)}
            placeholder="0"
          />
        </Campo>
      </div>
    </Modal>
  );
}
