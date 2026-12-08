"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Campos";
import { Card } from "@/components/ui/Elementos";
import { USUARIO_POR_DEFECTO, guardarUsuario, leerUsuario } from "@/lib/usuario";

/** Nombre de quien usa este dispositivo (se registra al marcar "Subido a inventario"). */
export function UsuarioDispositivo() {
  const [nombre, setNombre] = useState("");
  useEffect(() => {
    const actual = leerUsuario();
    setNombre(actual === USUARIO_POR_DEFECTO ? "" : actual);
  }, []);

  return (
    <Card className="p-3">
      <h2 className="mb-1 flex items-center gap-2 text-base font-bold">
        <Smartphone size={18} className="text-brand-500" /> Este dispositivo
      </h2>
      <p className="mb-2 text-xs text-slate-500">
        Tu nombre se guarda en el registro cuando marcas &quot;Subido a inventario&quot;.
      </p>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          guardarUsuario(nombre);
          toast.success(nombre.trim() ? `Nombre guardado: ${nombre.trim()}` : "Nombre borrado");
        }}
      >
        <Input
          value={nombre}
          maxLength={60}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Tu nombre"
          aria-label="Tu nombre"
        />
        <Button type="submit" className="shrink-0">
          Guardar
        </Button>
      </form>
    </Card>
  );
}
