"use client";

import { useMemo } from "react";
import { Desplegable } from "@/components/ui/Desplegable";
import { useCatalogo } from "@/components/providers/CatalogoProvider";
import type { Tipo } from "@/types";

interface ProductPickerProps {
  id?: string;
  tipo: Tipo | null;
  valor: string;
  onCambio: (nombre: string) => void;
  invalido?: boolean;
}

/** Desplegable con buscador: productos activos del tipo elegido. */
export function ProductPicker({ id, tipo, valor, onCambio, invalido }: ProductPickerProps) {
  const { productosDeTipo } = useCatalogo();

  const opciones = useMemo(
    () => (tipo ? productosDeTipo(tipo).map((p) => ({ valor: p.nombre, label: p.nombre })) : []),
    [tipo, productosDeTipo],
  );

  return (
    <Desplegable
      id={id}
      valor={valor}
      opciones={opciones}
      onCambio={onCambio}
      buscador
      placeholder={tipo ? "Elegir producto…" : "Primero elige el tipo"}
      placeholderBuscador="Buscar producto…"
      textoVacio="No hay productos de este tipo. Agrégalos en Configuración."
      deshabilitado={!tipo}
      invalido={invalido}
    />
  );
}
