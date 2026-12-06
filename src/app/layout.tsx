import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { AppProvider } from "@/components/providers/AppProvider";
import { ConfirmProvider } from "@/components/providers/ConfirmProvider";
import { RegistrarSW } from "@/components/layout/RegistrarSW";
import "./globals.css";

export const metadata: Metadata = {
  title: "BodegaLat",
  description: "Trazabilidad de producción y despacho",
  applicationName: "BodegaLat",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "BodegaLat", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#3B9EFF",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <ConfirmProvider>
          <AppProvider>{children}</AppProvider>
        </ConfirmProvider>
        <Toaster position="top-center" richColors closeButton toastOptions={{ duration: 3000 }} />
        <RegistrarSW />
      </body>
    </html>
  );
}
