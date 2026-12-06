"use client";

import { escucharAvances, escucharPendientes } from "@/services/produccion";
import { escucharDespachos } from "@/services/despachos";
import type { Avance, Despacho, RangoDias, Tarea } from "@/types";
import { useSuscripcion } from "./useSuscripcion";

export function usePendientes() {
  return useSuscripcion<Tarea[]>((ok, err) => escucharPendientes(ok, err), []);
}

export function useAvances(rango: RangoDias) {
  return useSuscripcion<Avance[]>(
    (ok, err) => escucharAvances(rango, ok, err),
    [rango.desde, rango.hasta],
  );
}

export function useDespachos(rango: RangoDias) {
  return useSuscripcion<Despacho[]>(
    (ok, err) => escucharDespachos(rango, ok, err),
    [rango.desde, rango.hasta],
  );
}
