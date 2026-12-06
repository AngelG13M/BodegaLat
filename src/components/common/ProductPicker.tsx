"use client";

import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { cn, textoBusqueda } from "@/lib/utils";
import { useCatalogo } from "@/components/providers/CatalogoProvider";
import type { Tipo } from "@/types";

interface ProductPickerProps {
  tipo: Tipo | null;
  valor: string;
  onCambio: (nombre: string) => void;
  invalido?: boolean;
}

/** Lista de productos del tipo elegido, con buscador. */
export function ProductPicker({ tipo, valor, onCambio, invalido }: ProductPickerProps) {
  const { productosDeTipo } = useCatalogo();
  const [busqueda, setBusqueda] = useState("");

  const productos = useMemo(() => {
    if (!tipo) return [];
    const q = textoBusqueda(busqueda);
    return productosDeTipo(tipo).filter((p) => !q || textoBusqueda(p.nombre).includes(q));
  }, [tipo, busqueda, productosDeTipo]);

  if (!tipo) {
    return (
      <p className="rounded-xl bg-slate-50 px-4 py-3 text-slate-500">Primero elige el tipo.</p>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border bg-white",
        invalido ? "border-red-400" : "border-slate-200",
      )}
    >
      <div className="relative border-b border-slate-100">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar producto…"
          className="w-full bg-transparent py-3 pl-10 pr-4 text-base outline-none placeholder:text-slate-400"
          autoComplete="off"
        />
      </div>
      <ul className="max-h-56 overflow-y-auto p-1.5" role="listbox" aria-label="Productos">
        {productos.length === 0 && (
          <li className="px-3 py-4 text-center text-slate-500">
            {busqueda ? "Sin resultados" : "No hay productos de este tipo. Agrégalos en Configuración."}
          </li>
        )}
        {productos.map((p) => {
          const sel = p.nombre === valor;
          return (
            <li key={p.id}>
              <button
                type="button"
                role="option"
                aria-selected={sel}
                onClick={() => onCambio(p.nombre)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-base transition",
                  sel ? "bg-brand-500 font-semibold text-white" : "hover:bg-brand-50",
                )}
              >
                {p.nombre}
                {sel && <Check size={18} />}
              </button>
            </li>
          );
        })}
      </ul>
      {valor && (
        <div className="border-t border-slate-100 bg-brand-50 px-4 py-2 text-sm text-brand-800">
          Seleccionado: <strong>{valor}</strong>
        </div>
      )}
    </div>
  );
}
