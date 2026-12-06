"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { asegurarAuth, firebaseConfigurado } from "@/lib/firebase";
import { cerrarSesion, guardarSesion, hashPin, leerSesion } from "@/lib/pin";
import { mensajeError } from "@/lib/utils";
import { asegurarDatosIniciales, escucharConfig, guardarPinHash } from "@/services/config";
import { limpiarRegistrosAntiguos } from "@/services/limpieza";
import { PantallaCarga, PantallaError } from "@/components/ui/Pantallas";

interface AppContextValue {
  /** Hash del PIN vigente en Firestore. */
  pinHash: string;
  /** El dispositivo tiene una sesión con el PIN vigente. */
  sesionValida: boolean;
  iniciarSesion: (pinHash: string) => void;
  salir: () => void;
  cambiarPin: (nuevoPin: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

type Estado =
  | { tipo: "cargando" }
  | { tipo: "sin-config" }
  | { tipo: "error"; mensaje: string }
  | { tipo: "listo" };

export function AppProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>({ tipo: "cargando" });
  const [pinHash, setPinHash] = useState("");
  const [sesion, setSesion] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!firebaseConfigurado()) {
      setEstado({ tipo: "sin-config" });
      return;
    }
    setSesion(leerSesion());
    let unsub: (() => void) | undefined;
    let cancelado = false;

    (async () => {
      try {
        await asegurarAuth();
        await asegurarDatosIniciales();
        if (cancelado) return;
        // Borra en segundo plano los registros finalizados de más de 30 días.
        limpiarRegistrosAntiguos().catch((err) => console.warn("Limpieza automática:", err));
        unsub = escucharConfig(
          (config) => {
            setPinHash(config?.pinHash ?? "");
            setEstado({ tipo: "listo" });
          },
          (err) => setEstado({ tipo: "error", mensaje: mensajeError(err) }),
        );
      } catch (err) {
        console.error(err);
        if (!cancelado) setEstado({ tipo: "error", mensaje: mensajeError(err) });
      }
    })();

    return () => {
      cancelado = true;
      unsub?.();
    };
  }, [intento]);

  const iniciarSesion = useCallback((hash: string) => {
    guardarSesion(hash);
    setSesion(hash);
  }, []);

  const salir = useCallback(() => {
    cerrarSesion();
    setSesion(null);
  }, []);

  /**
   * Cambia el PIN manteniendo la sesión de este dispositivo. Se actualizan
   * sesión y hash a la vez para no caer en la pantalla de PIN mientras llega
   * el cambio desde Firestore.
   */
  const cambiarPin = useCallback(
    async (nuevoPin: string) => {
      const anterior = pinHash;
      const hash = hashPin(nuevoPin);
      guardarSesion(hash);
      setSesion(hash);
      setPinHash(hash);
      try {
        await guardarPinHash(hash);
      } catch (err) {
        guardarSesion(anterior);
        setSesion(anterior);
        setPinHash(anterior);
        throw err;
      }
    },
    [pinHash],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      pinHash,
      sesionValida: Boolean(pinHash) && sesion === pinHash,
      iniciarSesion,
      salir,
      cambiarPin,
    }),
    [pinHash, sesion, iniciarSesion, salir, cambiarPin],
  );

  if (estado.tipo === "cargando") return <PantallaCarga />;
  if (estado.tipo === "sin-config") {
    return (
      <PantallaError
        titulo="Falta configurar Firebase"
        mensaje="Crea el archivo .env.local con los datos de tu proyecto Firebase (mira .env.example y el README) y vuelve a iniciar la app."
      />
    );
  }
  if (estado.tipo === "error") {
    return (
      <PantallaError
        titulo="No se pudo conectar"
        mensaje={estado.mensaje}
        onReintentar={() => {
          setEstado({ tipo: "cargando" });
          setIntento((n) => n + 1);
        }}
      />
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp debe usarse dentro de <AppProvider>");
  return ctx;
}
