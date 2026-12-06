"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useSuscripcion } from "@/hooks/useSuscripcion";
import { escucharProductos, escucharResponsables } from "@/services/catalogo";
import type { Producto, Responsable, Tipo } from "@/types";

interface CatalogoValue {
  productos: Producto[];
  responsables: Responsable[];
  cargando: boolean;
  productosDeTipo: (tipo: Tipo, soloActivos?: boolean) => Producto[];
  responsablesActivos: Responsable[];
}

const CatalogoContext = createContext<CatalogoValue | null>(null);

/** Productos y responsables, escuchados una sola vez para toda la app. */
export function CatalogoProvider({ children }: { children: ReactNode }) {
  const prod = useSuscripcion<Producto[]>((ok, err) => escucharProductos(ok, err), []);
  const resp = useSuscripcion<Responsable[]>((ok, err) => escucharResponsables(ok, err), []);

  const value = useMemo<CatalogoValue>(() => {
    const productos = prod.data ?? [];
    const responsables = resp.data ?? [];
    return {
      productos,
      responsables,
      cargando: prod.cargando || resp.cargando,
      productosDeTipo: (tipo, soloActivos = true) =>
        productos.filter((p) => p.tipo === tipo && (!soloActivos || p.activo)),
      responsablesActivos: responsables.filter((r) => r.activo),
    };
  }, [prod.data, prod.cargando, resp.data, resp.cargando]);

  return <CatalogoContext.Provider value={value}>{children}</CatalogoContext.Provider>;
}

export function useCatalogo(): CatalogoValue {
  const ctx = useContext(CatalogoContext);
  if (!ctx) throw new Error("useCatalogo debe usarse dentro de <CatalogoProvider>");
  return ctx;
}
