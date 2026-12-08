"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Pestanas } from "@/components/ui/Elementos";
import { usePendientes } from "@/hooks/useDatos";
import { TareaForm } from "@/components/produccion/TareaForm";
import { PendientesList } from "@/components/produccion/PendientesList";
import { FinalizadosList } from "@/components/produccion/FinalizadosList";
import {
  FILTROS_VACIOS,
  FiltrosProduccion,
  type Filtros,
} from "@/components/produccion/FiltrosProduccion";

type Pestana = "pendientes" | "finalizados";

export default function ProduccionPage() {
  const [pestana, setPestana] = useState<Pestana>("pendientes");
  const [filtros, setFiltros] = useState<Filtros>(FILTROS_VACIOS);
  const [nueva, setNueva] = useState(false);
  const { data: pendientes } = usePendientes();

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Pestanas<Pestana>
        valor={pestana}
        onCambio={setPestana}
        opciones={[
          {
            valor: "pendientes",
            label: (
              <>
                Pendientes
                {pendientes && pendientes.length > 0 && (
                  <span className="rounded-full bg-brand-500 px-1.5 text-[11px] font-bold leading-4 text-white">
                    {pendientes.length}
                  </span>
                )}
              </>
            ),
          },
          { valor: "finalizados", label: "Finalizados" },
        ]}
          />
        </div>
        <Button onClick={() => setNueva(true)} className="shrink-0" aria-label="Nueva tarea">
          <Plus size={17} /> <span className="hidden min-[380px]:inline">Nueva</span>
          <span className="hidden sm:inline">tarea</span>
        </Button>
      </div>

      <FiltrosProduccion filtros={filtros} onCambio={setFiltros} />

      {pestana === "pendientes" ? (
        <PendientesList filtros={filtros} />
      ) : (
        <FinalizadosList filtros={filtros} />
      )}

      {nueva && <TareaForm onCerrar={() => setNueva(false)} />}
    </div>
  );
}
