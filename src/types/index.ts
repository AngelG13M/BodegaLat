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

/**
 * Cantidad en cajas: `cajas` llenas de `unidadesPorCaja` unidades
 * más una caja incompleta opcional de `saldo` unidades.
 */
export interface Cantidad {
  unidadesPorCaja: number;
  cajas: number;
  /** Unidades de UNA caja incompleta (0 si no hay). */
  saldo: number;
}

/** Cantidad con sus totales calculados (como se guarda en avances y despachos). */
export interface CantidadConTotales extends Cantidad {
  /** cajas + (saldo > 0 ? 1 : 0) */
  totalCajas: number;
  /** unidadesPorCaja * cajas + saldo */
  totalUnidades: number;
}

export interface Tarea extends Cantidad {
  id: string;
  tipo: Tipo;
  producto: string;
  lote: string;
  /** Cajas llenas ya terminadas. */
  cajasHechas: number;
  /** La caja de saldo ya se terminó. */
  saldoHecho: boolean;
  responsable: string;
  estado: EstadoTarea;
  creadaEn: Date | null;
  actualizadaEn: Date | null;
  /** Viene del modelo antiguo (solo "cantidad"). */
  legado: boolean;
}

/** Registro FINALIZADO de producción: base del reporte de producción. */
export interface Avance extends CantidadConTotales {
  id: string;
  tareaId: string;
  tipo: Tipo;
  producto: string;
  lote: string;
  responsable: string;
  fecha: Date | null;
  /** Día en hora de Lima, formato aaaa-mm-dd. */
  dia: string;
  legado: boolean;
}

export interface Despacho extends CantidadConTotales {
  id: string;
  tipo: TipoDespacho;
  producto: string;
  lote: string;
  fecha: Date | null;
  /** Día en hora de Lima, formato aaaa-mm-dd. */
  dia: string;
  legado: boolean;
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

export type TareaInput = Pick<Tarea, "tipo" | "producto" | "lote" | "responsable"> & Cantidad;

export type DespachoInput = Pick<Despacho, "tipo" | "producto" | "lote"> & Cantidad;
