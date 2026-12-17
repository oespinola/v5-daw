/**
 * Frase de una Alerta tras normalizar (FR-01, FR-04). Entre palabras acepta solo espacio,
 * tabulación, CR y LF (no `\s`, que incluiría el NBSP). Lineal, sin cuantificadores anidados
 * (mitigación R-01); sin flag `g`, para que `test` no guarde `lastIndex` entre llamadas.
 */
const ALERT_PHRASE = /alerta[ \t\r\n]+de[ \t\r\n]+trading/;

/**
 * FR-01..FR-06: `true` si el texto contiene "alerta de trading" sin distinguir mayúsculas,
 * tilde aguda ni diéresis; `false` (ignorado) en otro caso. Un valor que no es texto se ignora
 * sin lanzar (mitigación R-05). No escribe en consola ni disco y no guarda estado.
 */
export function isAlert(text: string | null | undefined): boolean {
  if (typeof text !== "string") return false;
  const normalized = text.toLowerCase().normalize("NFD").replace(/[\u0301\u0308]/g, "");
  return ALERT_PHRASE.test(normalized);
}
