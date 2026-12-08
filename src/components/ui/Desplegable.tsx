"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search } from "lucide-react";
import { cn, textoBusqueda } from "@/lib/utils";

export interface OpcionDesplegable<T extends string> {
  valor: T;
  label: string;
  icono?: ReactNode;
}

interface DesplegableProps<T extends string> {
  id?: string;
  valor: T | "" | null;
  opciones: OpcionDesplegable<T>[];
  onCambio: (valor: T) => void;
  placeholder?: string;
  /** Muestra un buscador arriba de la lista. */
  buscador?: boolean;
  placeholderBuscador?: string;
  /** Texto cuando no hay opciones. */
  textoVacio?: string;
  invalido?: boolean;
  deshabilitado?: boolean;
  /** Etiqueta a mostrar si el valor actual no está entre las opciones. */
  labelValorActual?: string;
}

interface Posicion {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

const MARGEN = 8;
const ALTO_MAXIMO = 340;

/**
 * Selector desplegable: se abre al tocarlo, muestra la opción elegida,
 * se cierra al elegir o al tocar fuera. Opcionalmente con buscador.
 * La lista se dibuja en un portal para no quedar recortada dentro de modales.
 */
export function Desplegable<T extends string>({
  id,
  valor,
  opciones,
  onCambio,
  placeholder = "Seleccionar…",
  buscador = false,
  placeholderBuscador = "Buscar…",
  textoVacio = "No hay opciones",
  invalido,
  deshabilitado,
  labelValorActual,
}: DesplegableProps<T>) {
  const autoId = useId();
  const listaId = `${id ?? autoId}-lista`;
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [resaltado, setResaltado] = useState(0);
  const [pos, setPos] = useState<Posicion | null>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listaRef = useRef<HTMLUListElement>(null);

  const seleccionada = opciones.find((o) => o.valor === valor);
  const textoBoton = seleccionada?.label ?? (valor ? (labelValorActual ?? valor) : "");

  const filtradas = useMemo(() => {
    const q = textoBusqueda(busqueda);
    return q ? opciones.filter((o) => textoBusqueda(o.label).includes(q)) : opciones;
  }, [opciones, busqueda]);

  const cerrar = useCallback((devolverFoco = true) => {
    setAbierto(false);
    setBusqueda("");
    if (devolverFoco) botonRef.current?.focus();
  }, []);

  const elegir = (o: OpcionDesplegable<T>) => {
    onCambio(o.valor);
    cerrar();
  };

  const calcularPosicion = useCallback(() => {
    const r = botonRef.current?.getBoundingClientRect();
    if (!r) return;
    const altoVentana = window.visualViewport?.height ?? window.innerHeight;
    const abajo = altoVentana - r.bottom - MARGEN * 2;
    const arriba = r.top - MARGEN * 2;
    const haciaArriba = abajo < 220 && arriba > abajo;
    setPos({
      left: r.left,
      width: r.width,
      maxHeight: Math.min(ALTO_MAXIMO, haciaArriba ? arriba : abajo),
      ...(haciaArriba
        ? { bottom: window.innerHeight - r.top + MARGEN / 2 }
        : { top: r.bottom + MARGEN / 2 }),
    });
  }, []);

  // Posición: al abrir y cuando cambia el tamaño o hay scroll.
  useLayoutEffect(() => {
    if (!abierto) return;
    calcularPosicion();
    window.addEventListener("resize", calcularPosicion);
    window.addEventListener("scroll", calcularPosicion, true);
    window.visualViewport?.addEventListener("resize", calcularPosicion);
    return () => {
      window.removeEventListener("resize", calcularPosicion);
      window.removeEventListener("scroll", calcularPosicion, true);
      window.visualViewport?.removeEventListener("resize", calcularPosicion);
    };
  }, [abierto, calcularPosicion]);

  // Cerrar al tocar fuera.
  useEffect(() => {
    if (!abierto) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panelRef.current?.contains(t) || botonRef.current?.contains(t)) return;
      cerrar(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [abierto, cerrar]);

  // Al abrir: resaltar la opción elegida y llevarla a la vista.
  useEffect(() => {
    if (!abierto) return;
    const i = Math.max(0, opciones.findIndex((o) => o.valor === valor));
    setResaltado(i);
    requestAnimationFrame(() => {
      listaRef.current
        ?.querySelector<HTMLElement>(`[data-i="${i}"]`)
        ?.scrollIntoView({ block: "nearest" });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  useEffect(() => setResaltado(0), [busqueda]);

  // Teclado: flechas, Enter y Escape (Escape no cierra el modal de fondo).
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        e.preventDefault();
        cerrar();
      } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setResaltado((i) => {
          const n = filtradas.length;
          if (n === 0) return 0;
          const sig = e.key === "ArrowDown" ? (i + 1) % n : (i - 1 + n) % n;
          listaRef.current
            ?.querySelector<HTMLElement>(`[data-i="${sig}"]`)
            ?.scrollIntoView({ block: "nearest" });
          return sig;
        });
      } else if (e.key === "Enter") {
        const o = filtradas[resaltado];
        if (o) {
          e.preventDefault();
          onCambio(o.valor);
          cerrar();
        }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [abierto, filtradas, resaltado, onCambio, cerrar]);

  // En PC, enfocar el buscador; en celular no (evita abrir el teclado de golpe).
  const enfocarBuscador =
    typeof window !== "undefined" && window.matchMedia?.("(pointer: fine)").matches;

  return (
    <>
      <button
        ref={botonRef}
        id={id}
        type="button"
        disabled={deshabilitado}
        aria-haspopup="listbox"
        aria-expanded={abierto}
        aria-controls={abierto ? listaId : undefined}
        onClick={() => (abierto ? cerrar() : setAbierto(true))}
        className={cn(
          "input flex min-h-[2.4rem] items-center gap-2 text-left",
          abierto && "border-brand-400 ring-2 ring-brand-100",
          invalido && "input-error",
        )}
      >
        {seleccionada?.icono && (
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-brand-50 text-brand-600">
            {seleccionada.icono}
          </span>
        )}
        <span
          className={cn(
            "flex-1 truncate",
            textoBoton ? "font-semibold text-slate-800" : "text-slate-400",
          )}
        >
          {textoBoton || placeholder}
        </span>
        <ChevronDown
          size={17}
          className={cn("shrink-0 text-slate-400 transition-transform", abierto && "rotate-180")}
        />
      </button>

      {abierto &&
        pos &&
        createPortal(
          <div
            ref={panelRef}
            className="fixed z-[60] flex animate-fade-in flex-col overflow-hidden rounded-xl border border-brand-100 bg-white shadow-lift"
            style={{
              left: pos.left,
              width: pos.width,
              top: pos.top,
              bottom: pos.bottom,
              maxHeight: pos.maxHeight,
            }}
          >
            {buscador && (
              <div className="relative shrink-0 border-b border-slate-100 bg-brand-50/60">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-brand-400"
                />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder={placeholderBuscador}
                  autoFocus={enfocarBuscador}
                  autoComplete="off"
                  aria-label={placeholderBuscador}
                  aria-controls={listaId}
                  className="w-full bg-transparent py-2 pl-9 pr-3 text-[16px] outline-none placeholder:text-slate-400 sm:text-sm"
                />
              </div>
            )}
            <ul
              ref={listaRef}
              id={listaId}
              role="listbox"
              className="flex-1 overflow-y-auto overscroll-contain p-1"
            >
              {filtradas.length === 0 && (
                <li className="px-3 py-5 text-center text-slate-500">
                  {busqueda ? "Sin resultados" : textoVacio}
                </li>
              )}
              {filtradas.map((o, i) => {
                const sel = o.valor === valor;
                return (
                  <li key={o.valor} role="option" aria-selected={sel} data-i={i}>
                    <button
                      type="button"
                      onClick={() => elegir(o)}
                      onPointerEnter={() => setResaltado(i)}
                      className={cn(
                        "flex min-h-[2.4rem] w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition-colors",
                        sel
                          ? "bg-brand-500 font-semibold text-white"
                          : i === resaltado
                            ? "bg-brand-50 text-brand-800"
                            : "text-slate-700",
                      )}
                    >
                      {o.icono && (
                        <span
                          className={cn(
                            "flex h-6 w-6 shrink-0 items-center justify-center rounded-md",
                            sel ? "bg-white/20" : "bg-brand-50 text-brand-600",
                          )}
                        >
                          {o.icono}
                        </span>
                      )}
                      <span className="flex-1">{o.label}</span>
                      {sel && <Check size={16} className="shrink-0" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>,
          document.body,
        )}
    </>
  );
}
