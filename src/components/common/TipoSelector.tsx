"use client";

import { PillBottle, Tablets } from "lucide-react";
import { Desplegable } from "@/components/ui/Desplegable";
import { tipoInfo } from "@/lib/constants";
import type { Tipo } from "@/types";

interface TipoSelectorProps<T extends Tipo> {
  id?: string;
  tipos: T[];
  valor: T | null;
  onCambio: (tipo: T) => void;
  invalido?: boolean;
}

/** Desplegable para elegir el tipo de producto. */
export function TipoSelector<T extends Tipo>({ id, tipos, valor, onCambio, invalido }: TipoSelectorProps<T>) {
  const opciones = tipos.map((tipo) => {
    const info = tipoInfo(tipo);
    const Icono = info.envase === "frasco" ? PillBottle : Tablets;
    return { valor: tipo, label: info.label, icono: <Icono size={18} /> };
  });

  return (
    <Desplegable
      id={id}
      valor={valor}
      opciones={opciones}
      onCambio={onCambio}
      placeholder="Elegir tipo…"
      invalido={invalido}
    />
  );
}
