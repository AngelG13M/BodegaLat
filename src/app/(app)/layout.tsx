"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { CatalogoProvider } from "@/components/providers/CatalogoProvider";
import { Navegacion } from "@/components/layout/Navegacion";
import { PantallaCarga } from "@/components/ui/Pantallas";

/** Rutas protegidas por PIN. */
export default function AppLayout({ children }: { children: ReactNode }) {
  const { sesionValida } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!sesionValida) router.replace("/pin");
  }, [sesionValida, router]);

  if (!sesionValida) return <PantallaCarga />;

  return (
    <CatalogoProvider>
      <Navegacion />
      <div className="lg:pl-[17rem]">
        <main className="mx-auto w-full max-w-3xl px-4 pb-24 pt-5">{children}</main>
      </div>
    </CatalogoProvider>
  );
}
