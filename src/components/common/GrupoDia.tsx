import type { ReactNode } from "react";
import { etiquetaDia } from "@/lib/dates";
import { formatNumero } from "@/lib/utils";

/** Bloque de registros de un día con su total. */
export function GrupoDia({
  dia,
  total,
  children,
}: {
  dia: string;
  total: number;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <header className="sticky top-16 z-10 flex items-center justify-between rounded-xl bg-[#F5FAFF]/95 px-1 py-2 backdrop-blur">
        <h3 className="text-base font-bold text-slate-700">{etiquetaDia(dia)}</h3>
        <span className="rounded-full bg-brand-500 px-3 py-1 text-sm font-bold text-white">
          Total: {formatNumero(total)}
        </span>
      </header>
      <div className="card divide-y divide-slate-100">{children}</div>
    </section>
  );
}
