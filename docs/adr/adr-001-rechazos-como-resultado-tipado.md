# ADR-001: Rechazos de validación como resultado tipado, en funciones componibles

| Field | Value |
|-------|-------|
| Date | 2026-11-18 |
| Ticket | FEAT-001 |
| Status | Accepted |

## Context
FEAT-001 fue la primera validación del dominio (RF-01, RF-02, RF-13, RF-14; ver
`docs/daw/prd/prd-FEAT-001.md`). Hubo que decidir cómo se expresa un rechazo, con qué texto, y
qué granularidad tienen las funciones. RF-38 fija ~19 motivos en un orden donde "SL igual a la
Entrada" y "TP inválido" no son contiguos, y el TP calculado por indicadores (RF-24, AC-33)
también se rechaza como "TP inválido" con la dirección ya conocida.

## Options considered

### Option 1: excepción por rechazo, una sola función
- **Pros:** menos tipos; la función devuelve solo la dirección.
- **Cons:** mezcla rechazos de negocio con errores reales; quien registra (RF-05) tiene que
  atrapar y reinterpretar; obliga al pipeline de RF-38 a desarmar la función para intercalar
  los chequeos intermedios.

### Option 2: resultado tipado con códigos internos mapeados a texto
- **Pros:** identificadores estables e independientes del idioma.
- **Cons:** una capa de traducción sin uso hoy; dos fuentes para el mismo motivo.

### Option 3: resultado tipado con el texto literal de RF-38, en funciones componibles
- **Pros:** `{ ok: false, reason }` lleva un único motivo por construcción; el texto es el que
  pide el PRD, sin reinterpretación; `directionOf` y `checkTpSide` se pueden invocar por separado.
- **Cons:** el texto visible es parte del tipo (cambiarlo es cambiar código); depende de que los
  archivos estén en UTF-8 NFC.

## Decision
Se eligió la opción 3, confirmada por el usuario el 2026-11-18 tras la auditoría de arquitectura
de PLAN: `directionOf(entry, sl)`, `checkTpSide(side, entry, tp)` y `classifySignal(prices)`, que
las compone. `RejectionReason` es una unión de los literales de RF-38.

## Consequences
- Nuevos: `src/domain/rejection.ts`, `src/domain/signal.ts`, `src/domain/signal-direction.ts`.
- Cada validación futura de RF-38 suma su literal a `RejectionReason` y sigue el mismo patrón.
- El pipeline de RF-38 decide el orden intercalando funciones; `classifySignal` solo sirve
  cuando no hay chequeos entre medio.
- Variantes de texto ya presentes en el PRD ("datos de mercado no disponibles" con o sin
  sufijo) quedan para decidir cuando se agregue ese motivo.
