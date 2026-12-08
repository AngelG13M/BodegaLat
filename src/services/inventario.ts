/** Marca "Subido a inventario" en avances (producción finalizada) y despachos. */
import { Timestamp, deleteField, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export type ColeccionInventario = "avances" | "despachos";

/**
 * Marca o desmarca un registro. Al marcar guarda fecha/hora y quién lo subió;
 * al desmarcar borra esos datos.
 */
export function marcarInventario(
  coleccion: ColeccionInventario,
  id: string,
  subido: boolean,
  usuario: string,
): Promise<void> {
  const ref = doc(db(), coleccion, id);
  return subido
    ? updateDoc(ref, {
        subidoInventario: true,
        subidoInventarioFecha: Timestamp.now(),
        subidoInventarioPor: usuario,
      })
    : updateDoc(ref, {
        subidoInventario: false,
        subidoInventarioFecha: deleteField(),
        subidoInventarioPor: deleteField(),
      });
}

export type FiltroInventario = "todos" | "pendientes" | "subidos";

export function filtrarInventario<T extends { subidoInventario: boolean }>(
  items: T[],
  filtro: FiltroInventario,
): T[] {
  if (filtro === "todos") return items;
  return items.filter((i) => i.subidoInventario === (filtro === "subidos"));
}
