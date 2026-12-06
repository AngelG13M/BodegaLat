import { Loader2, WifiOff } from "lucide-react";
import { Logo } from "./Logo";
import { Button } from "./Button";

export function PantallaCarga() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gradient-to-b from-brand-50 to-white">
      <Logo grande />
      <Loader2 className="animate-spin text-brand-500" size={30} />
    </div>
  );
}

export function PantallaError({
  titulo,
  mensaje,
  onReintentar,
}: {
  titulo: string;
  mensaje: string;
  onReintentar?: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gradient-to-b from-brand-50 to-white px-6 text-center">
      <Logo grande />
      <div className="card max-w-sm space-y-3 p-6">
        <WifiOff className="mx-auto text-brand-500" size={36} />
        <h1 className="text-xl font-bold">{titulo}</h1>
        <p className="text-slate-600">{mensaje}</p>
        {onReintentar && (
          <Button bloque onClick={onReintentar}>
            Reintentar
          </Button>
        )}
      </div>
    </div>
  );
}
