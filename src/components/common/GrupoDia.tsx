import type { ReactNode } from "react";
import { etiquetaDia } from "@/lib/dates";
import { formatNumero } from "@/lib/utils";
import { textoCajas } from "@/lib/cajas";

/** Bloque de registros de un día con su total de cajas y unidades. */
export function GrupoDia({
  dia,
  cajas,
  unidades,
  children,
}: {
  dia: string;
  cajas: number;
  unidades: number;
  children: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <header className="sticky top-16 z-10 flex items-center justify-between rounded-xl bg-[#F5FAFF]/95 px-1 py-2 backdrop-blur">
        <h3 className="text-base font-bold text-slate-700">{etiquetaDia(dia)}</h3>
        <span className="rounded-full bg-brand-500 px-3 py-1 text-right text-sm font-bold text-white">
          {textoCajas(cajas)} · {formatNumero(unidades)} unid.
        </span>
      </header>
      <div className="card divide-y divide-slate-100">{children}</div>
    </section>
  );
}
