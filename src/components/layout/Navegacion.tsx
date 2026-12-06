"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  FileSpreadsheet,
  LogOut,
  Menu,
  Settings,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { useApp } from "@/components/providers/AppProvider";
import { useConfirmar } from "@/components/providers/ConfirmProvider";

const MENU: { href: string; label: string; icono: LucideIcon }[] = [
  { href: "/produccion", label: "Producción", icono: ClipboardList },
  { href: "/despacho", label: "Despacho", icono: Truck },
  { href: "/reportes", label: "Reportes", icono: FileSpreadsheet },
  { href: "/configuracion", label: "Configuración", icono: Settings },
];

/** Encabezado con menú hamburguesa (celular) y barra lateral fija (PC). */
export function Navegacion() {
  const [abierto, setAbierto] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { salir } = useApp();
  const confirmar = useConfirmar();

  useEffect(() => setAbierto(false), [pathname]);

  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto]);

  const cerrarSesion = async () => {
    setAbierto(false);
    const ok = await confirmar({
      titulo: "Cerrar sesión",
      mensaje: "Se pedirá el PIN para volver a entrar en este dispositivo.",
      textoConfirmar: "Cerrar sesión",
    });
    if (ok) {
      salir();
      router.replace("/pin");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-brand-100 bg-white/95 px-3 backdrop-blur lg:pl-[17rem]">
        <button
          type="button"
          onClick={() => setAbierto(true)}
          aria-label="Abrir menú"
          className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-brand-50 lg:hidden"
        >
          <Menu size={26} />
        </button>
        <Link href="/produccion" className="lg:hidden">
          <Logo />
        </Link>
        <span className="hidden text-lg font-semibold text-slate-500 lg:block">
          {MENU.find((m) => pathname.startsWith(m.href))?.label}
        </span>
      </header>

      {/* Fondo oscuro (solo celular) */}
      <div
        onClick={() => setAbierto(false)}
        aria-hidden
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/40 transition-opacity lg:hidden",
          abierto ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        aria-label="Menú principal"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[17rem] max-w-[85vw] flex-col bg-white shadow-lift transition-transform duration-200",
          "lg:translate-x-0 lg:border-r lg:border-brand-100 lg:shadow-none",
          abierto ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-brand-100 px-4">
          <Logo />
          <button
            type="button"
            onClick={() => setAbierto(false)}
            aria-label="Cerrar menú"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {MENU.map(({ href, label, icono: Icono }) => {
            const activo = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex h-14 items-center gap-3 rounded-2xl px-4 text-[17px] font-semibold transition",
                  activo
                    ? "bg-brand-500 text-white shadow-md shadow-brand-500/25"
                    : "text-slate-600 hover:bg-brand-50 hover:text-brand-700",
                )}
              >
                <Icono size={22} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="pb-safe border-t border-slate-100 p-3">
          <button
            type="button"
            onClick={cerrarSesion}
            className="flex h-14 w-full items-center gap-3 rounded-2xl px-4 text-[17px] font-semibold text-slate-600 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={22} />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
