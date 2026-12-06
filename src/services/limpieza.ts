/**
 * Limpieza automática: borra los registros FINALIZADOS con más de
 * DIAS_RETENCION días (avances, despachos y tareas finalizadas).
 * Las tareas pendientes nunca se borran.
 *
 * Funciona en el plan gratis de Firebase (sin Cloud Functions): se ejecuta
 * al abrir la app, como máximo una vez al día por dispositivo.
 */
import {
  collection,
  getDocs,
  limit,
  query,
  Timestamp,
  where,
  writeBatch,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { diaLima, sumarDias } from "@/lib/dates";

export const DIAS_RETENCION = 30;

const CLAVE_ULTIMA = "bodegalat.ultimaLimpieza";
const LOTE = 400; // máximo por tanda (el límite de Firestore es 500)

async function borrar(docs: QueryDocumentSnapshot[]): Promise<number> {
  for (let i = 0; i < docs.length; i += LOTE) {
    const batch = writeBatch(db());
    docs.slice(i, i + LOTE).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }
  return docs.length;
}

/** Borra por tandas todos los documentos con `dia` anterior al corte. */
async function borrarPorDia(coleccion: string, corte: string): Promise<number> {
  let total = 0;
  for (;;) {
    const snap = await getDocs(
      query(collection(db(), coleccion), where("dia", "<", corte), limit(LOTE)),
    );
    if (snap.empty) return total;
    total += await borrar(snap.docs);
    if (snap.size < LOTE) return total;
  }
}

/** Tareas finalizadas cuya última actualización es anterior al corte. */
async function borrarTareasFinalizadas(corte: Date): Promise<number> {
  const snap = await getDocs(
    query(collection(db(), "tareas"), where("estado", "==", "finalizada")),
  );
  const viejas = snap.docs.filter((d) => {
    const f = d.data().actualizadaEn;
    return f instanceof Timestamp && f.toDate() < corte;
  });
  return borrar(viejas);
}

export async function limpiarRegistrosAntiguos(): Promise<void> {
  const hoy = diaLima();
  try {
    if (window.localStorage.getItem(CLAVE_ULTIMA) === hoy) return;
  } catch {
    /* sin almacenamiento: se limpia igual */
  }

  // Se conservan hoy y los DIAS_RETENCION - 1 días anteriores.
  const corte = sumarDias(hoy, -(DIAS_RETENCION - 1));
  const corteFecha = new Date(`${corte}T05:00:00Z`); // 00:00 en Lima

  await borrarPorDia("avances", corte);
  await borrarPorDia("despachos", corte);
  await borrarTareasFinalizadas(corteFecha);

  try {
    window.localStorage.setItem(CLAVE_ULTIMA, hoy);
  } catch {
    /* nada que hacer */
  }
}
