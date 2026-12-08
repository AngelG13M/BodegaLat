"use client";

import { useState } from "react";
import { toast } from "sonner";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Campo, Input } from "@/components/ui/Campos";
import { Card } from "@/components/ui/Elementos";
import { useApp } from "@/components/providers/AppProvider";
import { esPinValido, hashPin } from "@/lib/pin";
import { PIN_LENGTH } from "@/lib/constants";
import { mensajeError } from "@/lib/utils";

function CampoPin(props: { id: string; label: string; valor: string; onCambio: (v: string) => void }) {
  return (
    <Campo label={props.label} htmlFor={props.id}>
      <Input
        id={props.id}
        type="password"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        maxLength={PIN_LENGTH}
        value={props.valor}
        onChange={(e) => props.onCambio(e.target.value.replace(/\D/g, ""))}
        className="text-center text-lg tracking-[0.6em]"
        placeholder="••••"
      />
    </Campo>
  );
}

export function CambiarPin() {
  const { pinHash, cambiarPin } = useApp();
  const [actual, setActual] = useState("");
  const [nuevo, setNuevo] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    if (hashPin(actual) !== pinHash) return toast.error("El PIN actual no es correcto.");
    if (!esPinValido(nuevo)) return toast.error(`El nuevo PIN debe tener ${PIN_LENGTH} dígitos.`);
    if (nuevo !== confirmacion) return toast.error("Los PIN nuevos no coinciden.");
    if (nuevo === actual) return toast.error("El nuevo PIN es igual al actual.");

    setGuardando(true);
    try {
      await cambiarPin(nuevo); // este dispositivo sigue con acceso
      setActual("");
      setNuevo("");
      setConfirmacion("");
      toast.success("PIN actualizado. Los demás dispositivos pedirán el nuevo PIN.");
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Card className="p-3">
      <h2 className="mb-2 flex items-center gap-2 text-base font-bold">
        <KeyRound size={17} className="text-brand-500" /> Cambiar PIN
      </h2>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          guardar();
        }}
      >
        <CampoPin id="pin-actual" label="PIN actual" valor={actual} onCambio={setActual} />
        <div className="grid grid-cols-2 gap-2">
          <CampoPin id="pin-nuevo" label="Nuevo PIN" valor={nuevo} onCambio={setNuevo} />
          <CampoPin id="pin-conf" label="Repetir nuevo" valor={confirmacion} onCambio={setConfirmacion} />
        </div>
        <Button type="submit" bloque cargando={guardando}>
          Guardar nuevo PIN
        </Button>
      </form>
    </Card>
  );
}
