import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Variante = "primario" | "secundario" | "fantasma" | "peligro" | "exito";
type Tamano = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  tamano?: Tamano;
  cargando?: boolean;
  bloque?: boolean;
}

const variantes: Record<Variante, string> = {
  primario:
    "bg-brand-500 text-white shadow-md shadow-brand-500/25 hover:bg-brand-600 active:bg-brand-700",
  secundario: "bg-brand-50 text-brand-700 hover:bg-brand-100 active:bg-brand-200",
  fantasma: "bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200",
  peligro: "bg-red-500 text-white shadow-md shadow-red-500/20 hover:bg-red-600 active:bg-red-700",
  exito:
    "bg-emerald-500 text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-600 active:bg-emerald-700",
};

const tamanos: Record<Tamano, string> = {
  sm: "h-10 px-3 text-sm gap-1.5 rounded-xl",
  md: "h-12 px-4 text-base gap-2 rounded-xl",
  lg: "h-14 px-6 text-lg gap-2.5 rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variante = "primario", tamano = "md", cargando, bloque, className, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || cargando}
      className={cn(
        "inline-flex select-none items-center justify-center font-semibold transition",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200",
        "disabled:cursor-not-allowed disabled:opacity-60",
        variantes[variante],
        tamanos[tamano],
        bloque && "w-full",
        className,
      )}
      {...props}
    >
      {cargando && <Loader2 className="animate-spin" size={18} />}
      {children}
    </button>
  );
});

/** Botón cuadrado con solo icono (requiere etiqueta accesible). */
export function IconButton({
  label,
  className,
  tono = "neutro",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; tono?: "neutro" | "peligro" }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200",
        tono === "peligro"
          ? "text-slate-400 hover:bg-red-50 hover:text-red-600"
          : "text-slate-500 hover:bg-brand-50 hover:text-brand-700",
        className,
      )}
      {...props}
    />
  );
}
