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
 * más varias cajas incompletas (`saldos`), cada una con sus unidades.
 */
export interface Cantidad {
  unidadesPorCaja: number;
  cajas: number;
  /** Unidades de cada caja incompleta (ej. [60, 45]). Puede estar vacía. */
  saldos: number[];
}

/** Cantidad con sus totales calculados (como se guarda en avances y despachos). */
export interface CantidadConTotales extends Cantidad {
  /** cajas + saldos.length */
  totalCajas: number;
  /** unidadesPorCaja * cajas + suma(saldos) */
  totalUnidades: number;
}

export interface Tarea extends Cantidad {
  id: string;
  tipo: Tipo;
  producto: string;
  lote: string;
  /** Cajas llenas ya terminadas. */
  cajasHechas: number;
  /** saldosHechos[i] = la caja de saldo i ya se terminó (mismo largo que saldos). */
  saldosHechos: boolean[];
  responsable: string;
  estado: EstadoTarea;
  creadaEn: Date | null;
  actualizadaEn: Date | null;
  /** Viene del modelo antiguo (solo "cantidad"). */
  legado: boolean;
}

/** Marca "Subido a inventario" de un registro finalizado o un despacho. */
export interface Inventario {
  /** Registros antiguos sin el campo cuentan como pendientes (false). */
  subidoInventario: boolean;
  subidoInventarioFecha: Date | null;
  subidoInventarioPor: string;
}

/** Registro FINALIZADO de producción: base del reporte de producción. */
export interface Avance extends CantidadConTotales, Inventario {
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

export interface Despacho extends CantidadConTotales, Inventario {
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
