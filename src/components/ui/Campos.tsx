import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface CampoProps {
  label: string;
  htmlFor?: string;
  error?: string | null;
  ayuda?: ReactNode;
  opcional?: boolean;
  children: ReactNode;
}

/** Envoltura de campo: etiqueta + control + ayuda/error. */
export function Campo({ label, htmlFor, error, ayuda, opcional, children }: CampoProps) {
  return (
    <div className="space-y-1">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-slate-700">
        {label}
        {opcional && <span className="ml-1 font-normal text-slate-400">(opcional)</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-red-600">{error}</p>
      ) : ayuda ? (
        <p className="text-xs text-slate-500">{ayuda}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { invalido?: boolean }
>(function Input({ className, invalido, ...props }, ref) {
  return <input ref={ref} className={cn("input", invalido && "input-error", className)} {...props} />;
});

/** Input para cantidades enteras: teclado numérico en el celular. */
export const InputCantidad = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { invalido?: boolean }
>(function InputCantidad({ className, ...props }, ref) {
  return (
    <Input
      ref={ref}
      type="number"
      inputMode="numeric"
      pattern="[0-9]*"
      min={1}
      step={1}
      className={cn("font-semibold", className)}
      {...props}
    />
  );
});

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "input appearance-none bg-[length:18px] bg-[right_0.6rem_center] bg-no-repeat pr-9",
        "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
