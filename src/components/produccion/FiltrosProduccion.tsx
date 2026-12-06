"use client";

import { Select } from "@/components/ui/Campos";
import { useCatalogo } from "@/components/providers/CatalogoProvider";
import { TIPOS } from "@/lib/constants";
import type { Tipo } from "@/types";

export interface Filtros {
  responsable: string;
  tipo: Tipo | "";
}

export const FILTROS_VACIOS: Filtros = { responsable: "", tipo: "" };

export function aplicarFiltros<T extends { responsable: string; tipo: Tipo }>(
  items: T[],
  f: Filtros,
): T[] {
  return items.filter(
    (i) => (!f.responsable || i.responsable === f.responsable) && (!f.tipo || i.tipo === f.tipo),
  );
}

export function FiltrosProduccion({
  filtros,
  onCambio,
}: {
  filtros: Filtros;
  onCambio: (f: Filtros) => void;
}) {
  const { responsables } = useCatalogo();
  return (
    <div className="grid grid-cols-2 gap-2">
      <Select
        aria-label="Filtrar por responsable"
        value={filtros.responsable}
        onChange={(e) => onCambio({ ...filtros, responsable: e.target.value })}
        className="py-2.5 text-[15px]"
      >
        <option value="">Todos los responsables</option>
        {responsables.map((r) => (
          <option key={r.id} value={r.nombre}>
            {r.nombre}
            {r.activo ? "" : " (inactivo)"}
          </option>
        ))}
      </Select>
      <Select
        aria-label="Filtrar por tipo"
        value={filtros.tipo}
        onChange={(e) => onCambio({ ...filtros, tipo: e.target.value as Tipo | "" })}
        className="py-2.5 text-[15px]"
      >
        <option value="">Todos los tipos</option>
        {TIPOS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </Select>
    </div>
  );
}
