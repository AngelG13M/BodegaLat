"use client";

import { useState } from "react";
import { toast } from "sonner";
import { User } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Campo, Input } from "@/components/ui/Campos";
import { Desplegable } from "@/components/ui/Desplegable";
import { TipoSelector } from "@/components/common/TipoSelector";
import { ProductPicker } from "@/components/common/ProductPicker";
import { CamposCantidad } from "@/components/common/CamposCantidad";
import { useCatalogo } from "@/components/providers/CatalogoProvider";
import { TIPO_VALUES } from "@/lib/constants";
import { mensajeError } from "@/lib/utils";
import {
  cantidadATexto,
  textoCajas,
  validarCantidad,
  type CantidadTexto,
  type ErroresCantidad,
} from "@/lib/cajas";
import { actualizarTarea, crearTarea } from "@/services/produccion";
import type { Tarea, Tipo } from "@/types";

interface Errores {
  tipo?: string;
  producto?: string;
  responsable?: string;
  cantidad?: ErroresCantidad;
}

/** Crear o editar una tarea de producción. */
export function TareaForm({ tarea, onCerrar }: { tarea?: Tarea; onCerrar: () => void }) {
  const { responsablesActivos } = useCatalogo();
  const [tipo, setTipo] = useState<Tipo | null>(tarea?.tipo ?? null);
  const [producto, setProducto] = useState(tarea?.producto ?? "");
  const [lote, setLote] = useState(tarea?.lote ?? "");
  const [cantidad, setCantidad] = useState<CantidadTexto>(() => cantidadATexto(tarea));
  const [responsable, setResponsable] = useState(tarea?.responsable ?? "");
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  const cajasHechas = tarea?.cajasHechas ?? 0;

  // Si el responsable de la tarea fue desactivado, se mantiene como opción.
  const opcionesResp = responsablesActivos.map((r) => r.nombre);
  if (responsable && !opcionesResp.includes(responsable)) opcionesResp.unshift(responsable);

  const cambiarTipo = (t: Tipo) => {
    if (t !== tipo) setProducto("");
    setTipo(t);
    setErrores((e) => ({ ...e, tipo: undefined }));
  };

  const guardar = async () => {
    const e: Errores = {};
    if (!tipo) e.tipo = "Elige el tipo.";
    if (!producto) e.producto = "Elige un producto.";
    if (!responsable) e.responsable = "Elige el responsable.";
    const v = validarCantidad(cantidad, { cajas: cajasHechas });
    if (!v.cantidad) e.cantidad = v.errores;
    setErrores(e);
    if (Object.keys(e).length > 0 || !v.cantidad) return;

    const datos = {
      tipo: tipo as Tipo,
      producto,
      lote: lote.trim(),
      responsable,
      ...v.cantidad,
    };
    setGuardando(true);
    try {
      if (tarea) {
        const completa = await actualizarTarea(tarea.id, datos);
        toast.success(completa ? "Tarea actualizada y completada ✅" : "Tarea actualizada");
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
        <div className="grid grid-cols-2 gap-2">
          <Button variante="secundario" onClick={onCerrar}>
            Cancelar
          </Button>
          <Button onClick={guardar} cargando={guardando}>
            {tarea ? "Guardar" : "Crear tarea"}
          </Button>
        </div>
      }
    >
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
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

        </div>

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

        <CamposCantidad
          idBase="tarea"
          numero={4}
          valor={cantidad}
          onCambio={(v) => {
            setCantidad(v);
            if (errores.cantidad) setErrores((e) => ({ ...e, cantidad: undefined }));
          }}
          errores={errores.cantidad ?? {}}
          ayudaCajas={
            cajasHechas > 0 ? `Ya hechas: ${textoCajas(cajasHechas)}. No puede ser menor.` : undefined
          }
        />

        <Campo label="7. Responsable" htmlFor="responsable" error={errores.responsable}>
          {opcionesResp.length === 0 ? (
            <p className="rounded-xl bg-amber-50 px-3 py-2 text-amber-800">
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
