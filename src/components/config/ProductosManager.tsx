"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Boxes, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Campos";
import { Card } from "@/components/ui/Elementos";
import { useCatalogo } from "@/components/providers/CatalogoProvider";
import { useConfirmar } from "@/components/providers/ConfirmProvider";
import { crearProducto, eliminarProducto, renombrarProducto } from "@/services/catalogo";
import { TIPOS, tipoLabel } from "@/lib/constants";
import { mensajeError, normalizarNombre, textoBusqueda } from "@/lib/utils";
import type { Producto, Tipo } from "@/types";
import { EditorNombre } from "./EditorNombre";

export function ProductosManager() {
  const { productos } = useCatalogo();
  const confirmar = useConfirmar();
  const [tipo, setTipo] = useState<Tipo>("frasco_original");
  const [busqueda, setBusqueda] = useState("");
  const [nuevo, setNuevo] = useState("");
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const delTipo = useMemo(() => productos.filter((p) => p.tipo === tipo), [productos, tipo]);
  const visibles = useMemo(() => {
    const q = textoBusqueda(busqueda);
    return q ? delTipo.filter((p) => textoBusqueda(p.nombre).includes(q)) : delTipo;
  }, [delTipo, busqueda]);

  const existe = (nombre: string, exceptoId?: string) =>
    delTipo.some((p) => p.id !== exceptoId && p.nombre === nombre);

  const agregar = async () => {
    const nombre = normalizarNombre(nuevo);
    if (!nombre) return toast.error("Escribe el nombre del producto.");
    if (existe(nombre)) return toast.error(`${nombre} ya existe en ${tipoLabel(tipo)}.`);
    setGuardando(true);
    try {
      await crearProducto(tipo, nombre);
      setNuevo("");
      toast.success(`${nombre} agregado a ${tipoLabel(tipo)}`);
    } catch (err) {
      toast.error(mensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  const renombrar = async (id: string, valor: string) => {
    const nombre = normalizarNombre(valor);
    if (!nombre) {
      toast.error("Escribe el nombre del producto.");
      return false;
    }
    if (existe(nombre, id)) {
      toast.error("Ya existe un producto con ese nombre.");
      return false;
    }
    try {
      await renombrarProducto(id, nombre);
      toast.success("Producto actualizado");
      return true;
    } catch (err) {
      toast.error(mensajeError(err));
      return false;
    }
  };

  const eliminar = async (p: Producto) => {
    const ok = await confirmar({
      titulo: "Eliminar producto",
      mensaje: (
        <>
          ¿Eliminar <strong>{p.nombre}</strong> de {tipoLabel(p.tipo)}? Los registros ya guardados
          no se modifican.
        </>
      ),
      textoConfirmar: "Eliminar",
      peligro: true,
    });
    if (!ok) return;
    try {
      await eliminarProducto(p.id);
      toast.success("Producto eliminado");
    } catch (err) {
      toast.error(mensajeError(err));
    }
  };

  return (
    <Card className="p-3">
      <h2 className="mb-2 flex items-center gap-2 text-base font-bold">
        <Boxes size={17} className="text-brand-500" /> Productos
      </h2>

      <Select
        value={tipo}
        onChange={(e) => {
          setTipo(e.target.value as Tipo);
          setEditandoId(null);
          setBusqueda("");
        }}
        aria-label="Tipo de producto"
        className="mb-3 font-semibold"
      >
        {TIPOS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label} ({productos.filter((p) => p.tipo === t.value).length})
          </option>
        ))}
      </Select>

      <form
        className="mb-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          agregar();
        }}
      >
        <Input
          value={nuevo}
          onChange={(e) => setNuevo(e.target.value)}
          placeholder={`Nuevo producto en ${tipoLabel(tipo)}`}
          maxLength={60}
          aria-label="Nombre del nuevo producto"
          className="uppercase placeholder:normal-case"
        />
        <Button type="submit" cargando={guardando} className="shrink-0">
          <Plus size={17} /> Agregar
        </Button>
      </form>

      <div className="relative mb-3">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          size={18}
        />
        <Input
          type="search"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar…"
          className="pl-10"
          aria-label="Buscar producto"
        />
      </div>

      {visibles.length === 0 ? (
        <p className="rounded-xl bg-brand-50 px-3 py-6 text-center text-slate-600">
          {busqueda ? "Sin resultados" : "No hay productos de este tipo."}
        </p>
      ) : (
        <ul className="max-h-[28rem] divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-100">
          {visibles.map((p) => (
            <li key={p.id} className="flex min-h-[40px] items-center gap-1 py-1 pl-4 pr-1">
              {editandoId === p.id ? (
                <EditorNombre
                  inicial={p.nombre}
                  onGuardar={(v) => renombrar(p.id, v)}
                  onCancelar={() => setEditandoId(null)}
                />
              ) : (
                <>
                  <span className="flex-1 font-semibold">{p.nombre}</span>
                  <IconButton label={`Editar ${p.nombre}`} onClick={() => setEditandoId(p.id)}>
                    <Pencil size={18} />
                  </IconButton>
                  <IconButton label={`Eliminar ${p.nombre}`} tono="peligro" onClick={() => eliminar(p)}>
                    <Trash2 size={18} />
                  </IconButton>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
