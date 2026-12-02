/** Dirección de una operación: LONG si SL < Entrada, SHORT si SL > Entrada. */
export type Side = "LONG" | "SHORT";

/** Terna Entrada/SL/TP de una Alerta. Precondición: finitos y > 0. */
export type SignalPrices = {
  readonly entry: number;
  readonly sl: number;
  readonly tp: number;
};
