/**
 * Nombre de quien usa este dispositivo (la app no tiene cuentas).
 * Se guarda en el dispositivo y se registra como "subidoInventarioPor".
 */
const CLAVE = "bodegalat.usuario";
export const USUARIO_POR_DEFECTO = "Usuario";

export function leerUsuario(): string {
  try {
    return window.localStorage.getItem(CLAVE)?.trim() || USUARIO_POR_DEFECTO;
  } catch {
    return USUARIO_POR_DEFECTO;
  }
}

export function guardarUsuario(nombre: string): void {
  try {
    window.localStorage.setItem(CLAVE, nombre.trim().replace(/\s+/g, " ").slice(0, 60));
  } catch {
    /* almacenamiento no disponible */
  }
}
