"use client";

import { useEffect, useState, type DependencyList } from "react";
import { mensajeError } from "@/lib/utils";

type Suscribir<T> = (onData: (data: T) => void, onError: (err: Error) => void) => () => void;

/** Escucha en tiempo real una consulta de Firestore. */
export function useSuscripcion<T>(suscribir: Suscribir<T>, deps: DependencyList) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(undefined);
    setError(null);
    const unsub = suscribir(
      (d) => setData(d),
      (err) => {
        console.error(err);
        setError(mensajeError(err));
      },
    );
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, cargando: data === undefined && !error, error };
}
