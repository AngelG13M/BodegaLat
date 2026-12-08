"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Users } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { Input } from "@/components/ui/Campos";
import { Card } from "@/components/ui/Elementos";
import { useCatalogo } from "@/components/providers/CatalogoProvider";
import {
  cambiarEstadoResponsable,
  crearResponsable,
  renombrarResponsable,
} from "@/services/catalogo";
import { cn, mensajeError } from "@/lib/utils";
import { EditorNombre, Interruptor } from "./EditorNombre";

function limpiar(nombre: string) {
  return nombre.trim().replace(/\s+/g, " ");
}

export function ResponsablesManager() {
  const { responsables } = useCatalogo();
  const [nuevo, setNuevo] = useState("");
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const existe = (nombre: string, exceptoId?: string) =>
    responsables.some(
      (r) => r.id !== exceptoId && r.nombre.toLowerCase() === nombre.toLowerCase(),
    );

  const agregar = async () => {
    const nombre = limpiar(nuevo);
    if (!nombre) return toast.error("Escribe un nombre.");
    if (existe(nombre)) return toast.error("Ese responsable ya existe.");
    setGuardando(true);
    try {
      await crearResponsable(nombre);
      setNuevo("");
      toast.success(`${nombre} agregado`);
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const renombrar = async (id: string, valor: string) => {
    const nombre = limpiar(valor);
    if (!nombre) {
      toast.error("Escribe un nombre.");
      return false;
    }
    if (existe(nombre, id)) {
      toast.error("Ese responsable ya existe.");
      return false;
    }
    try {
      await renombrarResponsable(id, nombre);
      toast.success("Responsable actualizado");
      return true;
    } catch (err) {
      toast.error(mensajeError(err));
      return false;
    }
  };

  const cambiarEstado = async (id: string, activo: boolean) => {
    try {
      await cambiarEstadoResponsable(id, activo);
      toast.success(activo ? "Responsable activado" : "Responsable desactivado");
    } catch (err) {
      toast.error(mensajeError(err));
    }
  };

  return (
    <Card className="p-3">
      <h2 className="mb-1 flex items-center gap-2 text-base font-bold">
        <Users size={17} className="text-brand-500" /> Responsables
      </h2>
      <p className="mb-2 text-sm text-slate-500">
        Los inactivos no aparecen al crear tareas, pero se conservan en el historial.
      </p>

      <form
        className="mb-2 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          agregar();
        }}
      >
        <Input
          value={nuevo}
          onChange={(e) => setNuevo(e.target.value)}
          placeholder="Nombre del responsable"
          maxLength={60}
          aria-label="Nombre del nuevo responsable"
        />
        <Button type="submit" cargando={guardando} className="shrink-0">
          <Plus size={17} /> Agregar
        </Button>
      </form>

      {responsables.length === 0 ? (
        <p className="rounded-xl bg-brand-50 px-3 py-6 text-center text-slate-600">
          Aún no hay responsables. Agrega el primero 👆
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100">
          {responsables.map((r) => (
            <li key={r.id} className="flex min-h-[44px] items-center gap-2 px-3 py-2">
              {editandoId === r.id ? (
                <EditorNombre
                  inicial={r.nombre}
                  onGuardar={(v) => renombrar(r.id, v)}
                  onCancelar={() => setEditandoId(null)}
                />
              ) : (
                <>
                  <span
                    className={cn(
                      "flex-1 text-base font-semibold",
                      !r.activo && "text-slate-400 line-through",
                    )}
                  >
                    {r.nombre}
                  </span>
                  <IconButton label={`Editar ${r.nombre}`} onClick={() => setEditandoId(r.id)}>
                    <Pencil size={18} />
                  </IconButton>
                  <Interruptor
                    activo={r.activo}
                    label={r.activo ? `Desactivar ${r.nombre}` : `Activar ${r.nombre}`}
                    onCambio={(v) => cambiarEstado(r.id, v)}
                  />
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
