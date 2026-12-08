"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { AlertTriangle, Check, FileSpreadsheet, Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Campo, Input } from "@/components/ui/Campos";
import { Card } from "@/components/ui/Elementos";
import { Modal } from "@/components/ui/Modal";
import { useApp } from "@/components/providers/AppProvider";
import { hashPin } from "@/lib/pin";
import { PIN_LENGTH } from "@/lib/constants";
import { formatNumero, mensajeError } from "@/lib/utils";
import {
  COLECCIONES_BORRABLES,
  NOMBRE_COLECCION,
  contarRegistros,
  limpiarBaseDeDatos,
  type Conteo,
  type Progreso,
} from "@/services/borrado";

const PALABRA = "BORRAR";

type Paso = "aviso" | "confirmar" | "borrando";

export function ZonaPeligrosa() {
  const [abierto, setAbierto] = useState(false);
  return (
    <Card className="border-2 border-red-200 p-3">
      <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-red-700">
        <AlertTriangle size={17} /> Zona peligrosa
      </h2>
      <p className="mb-2 text-sm text-slate-600">
        Borra todas las tareas, la producción finalizada y los despachos. Productos, responsables
        y PIN se conservan. <strong>No se puede deshacer.</strong>
      </p>
      <Button variante="peligro" bloque tamano="lg" onClick={() => setAbierto(true)}>
        <Trash2 size={17} /> Limpiar base de datos
      </Button>
      {abierto && <DialogoLimpiar onCerrar={() => setAbierto(false)} />}
    </Card>
  );
}

function DialogoLimpiar({ onCerrar }: { onCerrar: () => void }) {
  const { pinHash } = useApp();
  const [paso, setPaso] = useState<Paso>("aviso");
  const [conteo, setConteo] = useState<Conteo | null>(null);
  const [errorConteo, setErrorConteo] = useState(false);
  const [pin, setPin] = useState("");
  const [palabra, setPalabra] = useState("");
  const [errorPin, setErrorPin] = useState<string | null>(null);
  const [progreso, setProgreso] = useState<Progreso | null>(null);

  useEffect(() => {
    contarRegistros()
      .then(setConteo)
      .catch(() => setErrorConteo(true));
  }, []);

  const totalRegistros = conteo
    ? COLECCIONES_BORRABLES.reduce((s, c) => s + conteo[c], 0)
    : null;
  const listoParaBorrar = pin.length === PIN_LENGTH && palabra.trim() === PALABRA;
  const borrando = paso === "borrando";

  const borrar = async () => {
    if (hashPin(pin) !== pinHash) {
      setErrorPin("PIN incorrecto.");
      setPin("");
      return;
    }
    setPaso("borrando");
    try {
      const total = await limpiarBaseDeDatos(setProgreso);
      toast.success(
        total > 0
          ? `Base de datos limpiada: ${formatNumero(total)} registros borrados`
          : "La base de datos ya estaba vacía",
      );
      onCerrar();
    } catch (err) {
      toast.error(`No se terminó de borrar: ${mensajeError(err)} Puedes intentarlo de nuevo.`);
      setPaso("confirmar");
      setPin("");
      setPalabra("");
      setProgreso(null);
    }
  };

  const pie =
    paso === "aviso" ? (
      <div className="grid grid-cols-2 gap-2">
        <Button variante="secundario" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button variante="peligro" onClick={() => setPaso("confirmar")}>
          Continuar
        </Button>
      </div>
    ) : paso === "confirmar" ? (
      <div className="grid grid-cols-2 gap-2">
        <Button variante="secundario" onClick={onCerrar}>
          Cancelar
        </Button>
        <Button variante="peligro" disabled={!listoParaBorrar} onClick={borrar}>
          <Trash2 size={18} /> Borrar todo
        </Button>
      </div>
    ) : undefined;

  return (
    <Modal
      abierto
      // Mientras se borra no se puede cerrar.
      onCerrar={borrando ? () => undefined : onCerrar}
      titulo="Limpiar base de datos"
      pie={pie}
    >
      {paso === "aviso" && (
        <div className="space-y-3">
          <div className="flex gap-2 rounded-xl bg-red-50 p-3 text-red-800">
            <AlertTriangle className="mt-0.5 shrink-0" size={18} />
            <p>
              Esta acción <strong>borra para siempre</strong> los siguientes registros. No se puede
              deshacer.
            </p>
          </div>

          <div>
            <p className="mb-2 font-semibold text-slate-700">Se borrará:</p>
            <ul className="space-y-1.5">
              {COLECCIONES_BORRABLES.map((c) => (
                <li key={c} className="flex items-center gap-2 text-slate-700">
                  <X size={18} className="text-red-500" />
                  <span className="flex-1">
                    {NOMBRE_COLECCION[c]}
                    {c === "tareas" && (
                      <span className="text-slate-500"> (pendientes y completadas)</span>
                    )}
                  </span>
                  <span className="font-bold">
                    {conteo ? (
                      formatNumero(conteo[c])
                    ) : errorConteo ? (
                      "—"
                    ) : (
                      <Loader2 size={16} className="animate-spin text-slate-400" />
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-2 font-semibold text-slate-700">Se conserva:</p>
            <ul className="space-y-1.5 text-slate-700">
              {["Productos", "Responsables", "PIN y configuración"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check size={18} className="text-emerald-500" /> {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl bg-brand-50 p-3 text-brand-900">
            <p className="font-semibold">💡 Antes de borrar, descarga tus Excel</p>
            <p className="mt-1 text-sm">
              Guarda una copia de la producción y los despachos desde Reportes.
            </p>
            <Link
              href="/reportes"
              className="mt-3 inline-flex h-9 sm:h-8 items-center gap-2 rounded-xl bg-white px-3 text-sm font-semibold text-brand-700 shadow-soft hover:bg-brand-100"
            >
              <FileSpreadsheet size={18} /> Ir a Reportes
            </Link>
          </div>
        </div>
      )}

      {paso === "confirmar" && (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (listoParaBorrar) borrar();
          }}
        >
          <p className="text-slate-600">
            Para confirmar
            {totalRegistros !== null && (
              <> el borrado de <strong>{formatNumero(totalRegistros)} registros</strong></>
            )}
            , ingresa tu PIN y escribe <strong className="text-red-600">{PALABRA}</strong>.
          </p>
          <Campo label="PIN" htmlFor="pin-borrar" error={errorPin}>
            <Input
              id="pin-borrar"
              type="password"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              autoFocus
              maxLength={PIN_LENGTH}
              value={pin}
              invalido={Boolean(errorPin)}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, ""));
                setErrorPin(null);
              }}
              className="text-center text-lg tracking-[0.6em]"
              placeholder="••••"
            />
          </Campo>
          <Campo label={`Escribe ${PALABRA}`} htmlFor="palabra-borrar">
            <Input
              id="palabra-borrar"
              value={palabra}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              onChange={(e) => setPalabra(e.target.value.toUpperCase())}
              placeholder={PALABRA}
              className="text-center text-base font-bold tracking-widest"
            />
          </Campo>
          <button type="submit" hidden aria-hidden />
        </form>
      )}

      {paso === "borrando" && (
        <div className="space-y-3 py-4 text-center">
          <Loader2 className="mx-auto animate-spin text-red-500" size={30} />
          <p className="text-base font-bold text-slate-800">Borrando…</p>
          {progreso && (
            <>
              <div className="h-3 overflow-hidden rounded-full bg-red-50">
                <div
                  className="h-full rounded-full bg-red-500 transition-all duration-300"
                  style={{
                    width: `${progreso.total ? Math.min(100, (progreso.borrados / progreso.total) * 100) : 100}%`,
                  }}
                />
              </div>
              <p className="text-slate-600">
                {NOMBRE_COLECCION[progreso.coleccion]}:{" "}
                <strong>
                  {formatNumero(progreso.borrados)} de {formatNumero(progreso.total)}
                </strong>{" "}
                registros
              </p>
            </>
          )}
          <p className="text-sm text-slate-500">No cierres la app hasta que termine.</p>
        </div>
      )}
    </Modal>
  );
}
