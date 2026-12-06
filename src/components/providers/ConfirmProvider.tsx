"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface OpcionesConfirmacion {
  titulo: string;
  mensaje?: ReactNode;
  textoConfirmar?: string;
  textoCancelar?: string;
  peligro?: boolean;
}

type Confirmar = (opciones: OpcionesConfirmacion) => Promise<boolean>;

const ConfirmContext = createContext<Confirmar | null>(null);

/** Diálogo de confirmación reutilizable: `const ok = await confirmar({...})`. */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [opciones, setOpciones] = useState<OpcionesConfirmacion | null>(null);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const confirmar = useCallback<Confirmar>((op) => {
    setOpciones(op);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const cerrar = (resultado: boolean) => {
    resolver.current?.(resultado);
    resolver.current = null;
    setOpciones(null);
  };

  return (
    <ConfirmContext.Provider value={confirmar}>
      {children}
      <Modal abierto={opciones !== null} onCerrar={() => cerrar(false)} titulo={opciones?.titulo ?? ""}>
        {opciones && (
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              {opciones.peligro && (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertTriangle size={22} />
                </span>
              )}
              <div className="pt-1 text-base text-slate-600">{opciones.mensaje}</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variante="secundario" onClick={() => cerrar(false)}>
                {opciones.textoCancelar ?? "Cancelar"}
              </Button>
              <Button
                variante={opciones.peligro ? "peligro" : "primario"}
                onClick={() => cerrar(true)}
                autoFocus
              >
                {opciones.textoConfirmar ?? "Confirmar"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </ConfirmContext.Provider>
  );
}

export function useConfirmar(): Confirmar {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirmar debe usarse dentro de <ConfirmProvider>");
  return ctx;
}
