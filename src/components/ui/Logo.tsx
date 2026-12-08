import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ grande = false, className }: { grande?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center", grande ? "gap-3" : "gap-2", className)}>
      <span
        className={cn(
          "flex items-center justify-center bg-brand-500 text-white shadow-md shadow-brand-500/30",
          grande ? "h-16 w-16 rounded-2xl" : "h-7 w-7 rounded-lg",
        )}
      >
        <Package size={grande ? 34 : 16} strokeWidth={2.2} />
      </span>
      <span
        className={cn(
          "font-extrabold tracking-tight text-slate-800",
          grande ? "text-4xl" : "text-lg",
        )}
      >
        Bodega<span className="text-brand-500">Lat</span>
      </span>
    </div>
  );
}
