# Decisiones de implementación — FEAT-002

Formato: decisión — quién la aprobó — fecha — bloque.

- Los tests que solo prueban casos ignorados (AC-05, AC-06, R-05, D-01), y también AC-08 y AC-10, agregan un control positivo (`isAlert("alerta de trading") === true`), para que un stub que devuelve siempre `false` no los pase — usuario — 2026-12-17 — Block 1
- `test_ac10_texto_largo_menos_de_10ms` verifica además, sin medir tiempo, que un texto de 65 536 caracteres que termina en "alerta de trading" da `true`; la medición se hace solo sobre el texto sin la frase, después de una llamada de calentamiento — usuario — 2026-12-17 — Block 1
- `test_r05_valor_no_string_ignorado` pasa `42` y `{ text: "alerta de trading" }` con el cast `as unknown as string[]`, que es la forma que compila para simular en el test un adaptador que rompe el contrato de tipos — usuario — 2026-12-17 — Block 1
