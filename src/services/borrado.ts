/**
 * "Limpiar base de datos": borra TODOS los registros de trabajo
 * (tareas, avances y despachos). No toca productos, responsables ni config.
 */
import {
  collection,
  getCountFromServer,
  getDocs,
  limit,
  query,
  writeBatch,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export const COLECCIONES_BORRABLES = ["tareas", "avances", "despachos"] as const;
export type ColeccionBorrable = (typeof COLECCIONES_BORRABLES)[number];

export const NOMBRE_COLECCION: Record<ColeccionBorrable, string> = {
  tareas: "Tareas",
  avances: "Producción finalizada",
  despachos: "Despachos",
};

/** Límite de operaciones por writeBatch en Firestore. */
const LOTE = 500;

export type Conteo = Record<ColeccionBorrable, number>;

export interface Progreso {
  coleccion: ColeccionBorrable;
  borrados: number;
  total: number;
}

/** Cuenta los documentos de cada colección (consulta de agregación, no descarga los datos). */
export async function contarRegistros(): Promise<Conteo> {
  const entradas = await Promise.all(
    COLECCIONES_BORRABLES.map(async (c) => {
      const snap = await getCountFromServer(collection(db(), c));
      return [c, snap.data().count] as const;
    }),
  );
  return Object.fromEntries(entradas) as Conteo;
}

/**
 * Borra todo en tandas de 500 (writeBatch). Informa el progreso tras cada tanda.
 * Devuelve el total de documentos borrados.
 */
export async function limpiarBaseDeDatos(
  onProgreso: (p: Progreso) => void,
): Promise<number> {
  const conteo = await contarRegistros();
  const total = COLECCIONES_BORRABLES.reduce((s, c) => s + conteo[c], 0);
  let borrados = 0;
  onProgreso({ coleccion: COLECCIONES_BORRABLES[0], borrados, total });

  for (const coleccion of COLECCIONES_BORRABLES) {
    // Tope de vueltas por seguridad (por si llegan registros nuevos mientras se borra).
    const maxVueltas = Math.ceil(conteo[coleccion] / LOTE) + 20;
    for (let vuelta = 0; vuelta < maxVueltas; vuelta++) {
      const snap = await getDocs(query(collection(db(), coleccion), limit(LOTE)));
      if (snap.empty) break;

      const batch = writeBatch(db());
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();

      borrados += snap.size;
      onProgreso({ coleccion, borrados, total: Math.max(total, borrados) });
      if (snap.size < LOTE) break;
    }
  }
  return borrados;
}
