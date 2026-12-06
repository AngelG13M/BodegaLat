import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { hashPin } from "@/lib/pin";
import { PIN_INICIAL } from "@/lib/constants";
import { PRODUCTOS_INICIALES } from "@/lib/seedData";
import type { AppConfig, Tipo } from "@/types";

const configRef = () => doc(db(), "config", "app");

/**
 * Primera ejecución: crea el PIN inicial y carga los productos.
 * Usa una transacción para que dos dispositivos no dupliquen la carga.
 */
export async function asegurarDatosIniciales(): Promise<void> {
  const productosCol = collection(db(), "productos");
  // Si config/app se borró (p. ej. para restablecer el PIN), no duplicar productos.
  const hayProductos = !(await getDocs(query(productosCol, limit(1)))).empty;

  await runTransaction(db(), async (tx) => {
    const snap = await tx.get(configRef());
    if (snap.exists() && snap.data().seeded === true) return;

    if (!hayProductos) {
      for (const [tipo, nombres] of Object.entries(PRODUCTOS_INICIALES) as [Tipo, string[]][]) {
        for (const nombre of nombres) {
          tx.set(doc(productosCol), { tipo, nombre, activo: true });
        }
      }
    }
    const pinHash = snap.exists() && typeof snap.data().pinHash === "string"
      ? (snap.data().pinHash as string)
      : hashPin(PIN_INICIAL);
    tx.set(configRef(), { pinHash, seeded: true });
  });
}

export function escucharConfig(
  onData: (config: AppConfig | null) => void,
  onError: (err: Error) => void,
): () => void {
  return onSnapshot(
    configRef(),
    (snap) => {
      if (!snap.exists()) return onData(null);
      const d = snap.data();
      onData({ pinHash: String(d.pinHash ?? ""), seeded: d.seeded === true });
    },
    onError,
  );
}

export function guardarPinHash(pinHash: string): Promise<void> {
  return updateDoc(configRef(), { pinHash });
}
