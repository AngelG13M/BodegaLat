"use client";

import { useState } from "react";
import { toast } from "sonner";
import { User } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Campo, Input, InputCantidad } from "@/components/ui/Campos";
import { Desplegable } from "@/components/ui/Desplegable";
import { TipoSelector } from "@/components/common/TipoSelector";
import { ProductPicker } from "@/components/common/ProductPicker";
import { useCatalogo } from "@/components/providers/CatalogoProvider";
import { CANTIDAD_MAXIMA, TIPO_VALUES } from "@/lib/constants";
import { mensajeError, parseCantidad } from "@/lib/utils";
import { actualizarTarea, crearTarea } from "@/services/produccion";
import type { Tarea, Tipo } from "@/types";

interface Errores {
  tipo?: string;
  producto?: string;
  cantidad?: string;
  responsable?: string;
}

/** Crear o editar una tarea de producción. */
export function TareaForm({ tarea, onCerrar }: { tarea?: Tarea; onCerrar: () => void }) {
  const { responsablesActivos } = useCatalogo();
  const [tipo, setTipo] = useState<Tipo | null>(tarea?.tipo ?? null);
  const [producto, setProducto] = useState(tarea?.producto ?? "");
  const [lote, setLote] = useState(tarea?.lote ?? "");
  const [cantidad, setCantidad] = useState(tarea ? String(tarea.cantidadTotal) : "");
  const [responsable, setResponsable] = useState(tarea?.responsable ?? "");
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  const hecha = tarea?.cantidadHecha ?? 0;

  // Si el responsable de la tarea fue desactivado, se mantiene como opción.
  const opcionesResp = responsablesActivos.map((r) => r.nombre);
  if (responsable && !opcionesResp.includes(responsable)) opcionesResp.unshift(responsable);

  const cambiarTipo = (t: Tipo) => {
    if (t !== tipo) setProducto("");
    setTipo(t);
    setErrores((e) => ({ ...e, tipo: undefined }));
  };

  const validar = (): Errores => {
    const e: Errores = {};
    if (!tipo) e.tipo = "Elige el tipo.";
    if (!producto) e.producto = "Elige un producto.";
    const n = parseCantidad(cantidad);
    if (n === null) e.cantidad = "Ingresa una cantidad mayor a 0.";
    else if (n > CANTIDAD_MAXIMA) e.cantidad = "La cantidad es demasiado grande.";
    else if (n < hecha) e.cantidad = `No puede ser menor a lo ya hecho (${hecha}).`;
    if (!responsable) e.responsable = "Elige el responsable.";
    return e;
  };

  const guardar = async () => {
    const e = validar();
    setErrores(e);
    if (Object.keys(e).length > 0) return;

    const datos = {
      tipo: tipo as Tipo,
      producto,
      lote: lote.trim(),
      cantidadTotal: parseCantidad(cantidad) as number,
      responsable,
    };
    setGuardando(true);
    try {
      if (tarea) {
        await actualizarTarea(tarea.id, datos);
        toast.success(
          datos.cantidadTotal === hecha ? "Tarea actualizada y completada ✅" : "Tarea actualizada",
        );
      } else {
        await crearTarea(datos);
        toast.success("Tarea creada");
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
      titulo={tarea ? "Editar tarea" : "Nueva tarea"}
      pie={
        <div className="grid grid-cols-2 gap-3">
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={guardar} cargando={guardando}>
            {tarea ? "Guardar" : "Crear tarea"}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <Campo label="1. Tipo" htmlFor="tipo" error={errores.tipo}>
          <TipoSelector
            id="tipo"
            tipos={TIPO_VALUES}
            valor={tipo}
            onCambio={cambiarTipo}
            invalido={Boolean(errores.tipo)}
          />
        </Campo>

        <Campo label="2. Producto" htmlFor="producto" error={errores.producto}>
          <ProductPicker
            id="producto"
            tipo={tipo}
            valor={producto}
            invalido={Boolean(errores.producto)}
            onCambio={(p) => {
              setProducto(p);
              setErrores((e) => ({ ...e, producto: undefined }));
            }}
          />
        </Campo>

        <Campo label="3. Lote" htmlFor="lote" opcional>
          <Input
            id="lote"
            value={lote}
            maxLength={40}
            onChange={(e) => setLote(e.target.value)}
            placeholder="Ej: L2412"
            autoComplete="off"
          />
        </Campo>

        <Campo
          label="4. Cantidad"
          htmlFor="cantidad"
          error={errores.cantidad}
          ayuda={hecha > 0 ? `Ya se hicieron ${hecha}. El total no puede ser menor.` : undefined}
        >
          <InputCantidad
            id="cantidad"
            value={cantidad}
            invalido={Boolean(errores.cantidad)}
            min={Math.max(1, hecha)}
            onChange={(e) => setCantidad(e.target.value)}
            placeholder="0"
          />
        </Campo>

        <Campo label="5. Responsable" htmlFor="responsable" error={errores.responsable}>
          {opcionesResp.length === 0 ? (
            <p className="rounded-xl bg-amber-50 px-4 py-3 text-amber-800">
              No hay responsables activos. Agrégalos en <strong>Configuración</strong>.
            </p>
          ) : (
            <Desplegable
              id="responsable"
              valor={responsable}
              opciones={opcionesResp.map((n) => ({
                valor: n,
                label: n,
                icono: <User size={18} />,
              }))}
              onCambio={(n) => {
                setResponsable(n);
                setErrores((e) => ({ ...e, responsable: undefined }));
              }}
              buscador={opcionesResp.length > 8}
              placeholder="Elegir responsable…"
              placeholderBuscador="Buscar responsable…"
              invalido={Boolean(errores.responsable)}
            />
          )}
        </Campo>
      </div>
    </Modal>
  );
}
