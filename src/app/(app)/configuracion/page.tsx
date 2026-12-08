"use client";

import { TituloPagina } from "@/components/ui/Elementos";
import { ResponsablesManager } from "@/components/config/ResponsablesManager";
import { ProductosManager } from "@/components/config/ProductosManager";
import { CambiarPin } from "@/components/config/CambiarPin";
import { UsuarioDispositivo } from "@/components/config/UsuarioDispositivo";
import { ZonaPeligrosa } from "@/components/config/ZonaPeligrosa";

export default function ConfiguracionPage() {
  return (
    <div className="space-y-3">
      <TituloPagina titulo="Configuración" />
      <ResponsablesManager />
      <ProductosManager />
      <UsuarioDispositivo />
      <CambiarPin />
      <ZonaPeligrosa />
    </div>
  );
}
