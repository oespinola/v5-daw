import type { RejectionReason } from "./rejection.js";
import type { Side, SignalPrices } from "./signal.js";

/** Veredicto de dirección y coherencia: un lado o exactamente un motivo de rechazo (ADR-001). */
export type DirectionVerdict =
  | { readonly ok: true; readonly side: Side }
  | { readonly ok: false; readonly reason: RejectionReason };

/**
 * Precondición (mitigación R-01): todo precio es finito y > 0. Romperla es un error de
 * programación, no un motivo de rechazo, por eso lanza en vez de devolver un veredicto.
 */
function assertPrice(name: "entry" | "sl" | "tp", value: number): void {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} debe ser un número finito > 0, recibido ${String(value)}`);
  }
}

/** FR-01..FR-03: LONG si SL < Entrada, SHORT si SL > Entrada; SL = Entrada se rechaza. */
export function directionOf(
  entry: number,
  sl: number,
):
  | { readonly ok: true; readonly side: Side }
  | { readonly ok: false; readonly reason: "SL igual a la Entrada" } {
  assertPrice("entry", entry);
  assertPrice("sl", sl);
  if (sl === entry) return { ok: false, reason: "SL igual a la Entrada" };
  return { ok: true, side: sl < entry ? "LONG" : "SHORT" };
}

/** FR-04, FR-05: el TP debe quedar del lado de la ganancia según la dirección. */
export function checkTpSide(
  side: Side,
  entry: number,
  tp: number,
): { readonly ok: true } | { readonly ok: false; readonly reason: "TP inválido" } {
  assertPrice("entry", entry);
  assertPrice("tp", tp);
  const valid = side === "LONG" ? tp > entry : tp < entry;
  return valid ? { ok: true } : { ok: false, reason: "TP inválido" };
}

/** FR-06, FR-07: compone ambas validaciones; un rechazo de dirección no evalúa el TP. */
export function classifySignal(p: SignalPrices): DirectionVerdict {
  const direction = directionOf(p.entry, p.sl);
  if (!direction.ok) return direction;
  const tp = checkTpSide(direction.side, p.entry, p.tp);
  if (!tp.ok) return tp;
  return { ok: true, side: direction.side };
}
