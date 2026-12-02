# PRD FEAT-001: Dirección y coherencia de la señal

| Field | Value |
|-------|-------|
| Ticket | FEAT-001 |
| Tracker | none |
| Date | 2026-11-18 |
| PRD loops | 0 |
| Loops since last human decision | 0 |

## Context and Problem

SignalBridge recibe alertas de trading con Entrada, Stop Loss (SL) y Take Profit (TP). Antes de
operar una alerta hay que saber hacia dónde apunta (LONG o SHORT) y descartar las que son
incoherentes: un SL pegado a la Entrada no tiene dirección, y un TP del lado equivocado cerraría
la posición con pérdida o al instante.

Este ticket cubre ese subconjunto de [PRD-001](../../../prd/PRD-001-ingesta-validacion.md):
RF-01, RF-02, RF-13 y RF-14 (criterios de origen AC-01, AC-02, AC-03, AC-04 y AC-19). Es la
primera funcionalidad del repositorio.

## Goals

- Clasificar cada señal como LONG o SHORT a partir de la relación entre SL y Entrada.
- Rechazar las señales incoherentes con un motivo único y exacto, tal como lo nombra RF-38, para
  que el registro posterior (RF-05) pueda usarlo sin reinterpretarlo.

## Functional Requirements

- FR-01: El sistema debe clasificar una señal como LONG cuando el SL es menor que la Entrada
  (origen: RF-01).
- FR-02: El sistema debe clasificar una señal como SHORT cuando el SL es mayor que la Entrada
  (origen: RF-02).
- FR-03: El sistema debe rechazar con el motivo "SL igual a la Entrada" una señal cuyo SL es igual
  a la Entrada (origen: RF-14).
- FR-04: El sistema debe rechazar con el motivo "TP inválido" una señal LONG cuyo TP es menor o
  igual que la Entrada (origen: RF-13).
- FR-05: El sistema debe rechazar con el motivo "TP inválido" una señal SHORT cuyo TP es mayor o
  igual que la Entrada (origen: RF-13).
- FR-06: El sistema debe informar un único motivo de rechazo por señal, evaluando "SL igual a la
  Entrada" antes que "TP inválido", según el orden de RF-38.
- FR-07: El sistema debe informar, para una señal que no se rechaza, su dirección (LONG o SHORT)
  sin motivo de rechazo.
- FR-08: El sistema debe devolver el resultado (dirección o motivo de rechazo) a quien lo invoca,
  sin registrarlo él mismo; el registro en el log es de RF-05 (decisión del usuario, 2026-11-18).

## Non-Functional Requirements

- NFR-01: La clasificación debe ser determinista: la misma terna (Entrada, SL, TP) produce el mismo
  resultado en el 100 % de las evaluaciones, sin depender de reloj, red, disco ni estado previo.

## Acceptance Criteria

*(EARS — see `.daw/rules/validation-rules.instructions.md` §1 for the five patterns)*

- AC-01 (FR-01, FR-07): WHEN el sistema evalúa una señal con SL menor que la Entrada y TP mayor que
  la Entrada (p. ej. Entrada 100, SL 95, TP 110), THE sistema SHALL clasificarla como LONG, sin
  motivo de rechazo. (Origen: AC-01 de PRD-001.)
- AC-02 (FR-04): IF una señal LONG tiene TP menor o igual que la Entrada (p. ej. Entrada 100, SL 95,
  TP 100; o Entrada 100, SL 95, TP 90), THEN THE sistema SHALL rechazarla con el motivo exacto
  "TP inválido". (Origen: AC-02 de PRD-001.)
- AC-03 (FR-02, FR-07): WHEN el sistema evalúa una señal con SL mayor que la Entrada y TP menor que
  la Entrada (p. ej. Entrada 100, SL 105, TP 90), THE sistema SHALL clasificarla como SHORT, sin
  motivo de rechazo. (Origen: AC-03 de PRD-001.)
- AC-04 (FR-05): IF una señal SHORT tiene TP mayor o igual que la Entrada (p. ej. Entrada 100, SL
  105, TP 100; o Entrada 100, SL 105, TP 110), THEN THE sistema SHALL rechazarla con el motivo
  exacto "TP inválido". (Origen: AC-04 de PRD-001.)
- AC-05 (FR-03, FR-06): IF una señal tiene SL igual a la Entrada, cualquiera sea su TP (p. ej.
  Entrada 100, SL 100, TP 110; o Entrada 100, SL 100, TP 100), THEN THE sistema SHALL rechazarla con
  el motivo exacto "SL igual a la Entrada" y ningún otro motivo. (Origen: AC-19 de PRD-001.)
- AC-06 (FR-08): WHEN el sistema clasifica o rechaza una señal, THE sistema SHALL devolver el
  resultado a quien lo invocó sin escribir en el log, la consola ni el disco.
- AC-07 (NFR-01): WHEN el sistema evalúa dos veces la misma terna (Entrada, SL, TP), THE sistema
  SHALL devolver el mismo resultado en ambas evaluaciones.

## Out of Scope

- Registrar el resultado en el log (RF-05, PRD-000): este ticket solo devuelve el motivo.
- Validar que Entrada, SL y TP sean números finitos y mayores que 0: es una precondición que
  garantiza la extracción (RF-09, RF-17), no un motivo de rechazo nuevo (decisión del usuario,
  2026-11-18).
- Calcular el TP cuando el objetivo no trae precio (RF-24, RF-36): aquí el TP siempre llega numérico.
- Mapeo del ticker (RF-31) y ajuste al tickSize (RF-37).
- El resto de las validaciones de RF-38 y su orden respecto de estas dos.
- Extracción de datos del mensaje y de la imagen (RF-09, RF-16).

## Risks and Mitigations

- Riesgo: la extracción deja pasar un precio no positivo o no numérico y la regla lo clasifica
  igual → mitigación: la precondición queda escrita en este PRD y es un requisito explícito del
  ticket de extracción (RF-09/RF-17).
- Riesgo: "igual" comparado sobre valores con distinta escala (p. ej. antes y después del mapeo
  ×1000 de RF-31 o del ajuste al tick de RF-37) da resultados distintos → mitigación: el ticket que
  integre RF-38 define en qué punto del flujo se invoca esta clasificación; aquí se compara la terna
  tal como llega.

## Dependencies

- [PRD-001](../../../prd/PRD-001-ingesta-validacion.md): fuente de RF-01, RF-02, RF-13, RF-14 y del
  orden de RF-38.
- Ticket futuro de log (RF-05, PRD-000): consumirá el motivo que devuelve esta clasificación.
- Ticket futuro de extracción (RF-09, RF-17): garantiza la precondición de precios finitos y > 0.
- Ninguna funcionalidad previa del repositorio: es la primera.
