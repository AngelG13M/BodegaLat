"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { PinPad } from "@/components/pin/PinPad";
import { useApp } from "@/components/providers/AppProvider";
import { hashPin } from "@/lib/pin";

export default function PinPage() {
  const router = useRouter();
  const { pinHash, sesionValida, iniciarSesion } = useApp();

  useEffect(() => {
    if (sesionValida) router.replace("/produccion");
  }, [sesionValida, router]);

  const verificar = (pin: string) => {
    const hash = hashPin(pin);
    if (hash !== pinHash) return false;
    iniciarSesion(hash);
    return true;
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-b from-brand-50 via-white to-white px-6 py-10">
      <Logo grande className="mb-3" />
      <p className="mb-10 text-slate-500">Producción y despacho</p>
      <PinPad onCompleto={verificar} />
    </main>
  );
}
