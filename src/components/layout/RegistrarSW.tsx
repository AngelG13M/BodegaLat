"use client";

import { useEffect } from "react";

/** Registra el service worker (necesario para instalar como app en algunos celulares). */
export function RegistrarSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);
  return null;
}
