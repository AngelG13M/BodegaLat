/** Tipos de producto que se etiquetan en Producción. */
export type Tipo =
  | "frasco_original"
  | "frasco_muestra"
  | "sachet_original"
  | "sachet_muestra";

/** Solo los originales se despachan. */
export type TipoDespacho = Extract<Tipo, "frasco_original" | "sachet_original">;

export type EstadoTarea = "pendiente" | "finalizada";

export interface Producto {
  id: string;
  tipo: Tipo;
  nombre: string;
  activo: boolean;
}

export interface Responsable {
  id: string;
  nombre: string;
  activo: boolean;
}

export interface Tarea {
  id: string;
  tipo: Tipo;
  producto: string;
  lote: string;
  cantidadTotal: number;
  cantidadHecha: number;
  responsable: string;
  estado: EstadoTarea;
  creadaEn: Date | null;
  actualizadaEn: Date | null;
}

/** Registro FINALIZADO de producción: base del reporte de producción. */
export interface Avance {
  id: string;
  tareaId: string;
  tipo: Tipo;
  producto: string;
  lote: string;
  cantidad: number;
  responsable: string;
  fecha: Date | null;
  /** Día en hora de Lima, formato aaaa-mm-dd. */
  dia: string;
}

export interface Despacho {
  id: string;
  tipo: TipoDespacho;
  producto: string;
  lote: string;
  cantidad: number;
  fecha: Date | null;
  /** Día en hora de Lima, formato aaaa-mm-dd. */
  dia: string;
}

export interface AppConfig {
  pinHash: string;
  seeded: boolean;
}

/** Rango de días inclusivo, ambos en formato aaaa-mm-dd. */
export interface RangoDias {
  desde: string;
  hasta: string;
}

export type TareaInput = Pick<
  Tarea,
  "tipo" | "producto" | "lote" | "cantidadTotal" | "responsable"
>;

export type DespachoInput = Pick<Despacho, "tipo" | "producto" | "lote" | "cantidad">;
