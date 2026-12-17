# PRD FEAT-002: Filtro de mensajes "alerta de trading"

| Field | Value |
|-------|-------|
| Ticket | FEAT-002 |
| Tracker | none |
| Date | 2026-12-17 |
| PRD loops | 1 |
| Loops since last human decision | 0 |

## Context and Problem

El grupo de WhatsApp que lee SignalBridge no trae solo alertas: también hay charla, saludos y
avisos. Antes de extraer datos o validar nada, el sistema tiene que decidir si un mensaje es una
Alerta o si se ignora. Hoy no existe esa decisión: el repositorio solo clasifica una terna de
precios que ya se sabe que viene de una alerta (FEAT-001).

Este ticket cubre ese subconjunto de [PRD-001](../../../prd/PRD-001-ingesta-validacion.md):
RF-03 (criterios de origen AC-05 y AC-35). Es la puerta de entrada del flujo: lo que no pasa este
filtro no se procesa ni se registra.

## Goals

- Reconocer como Alerta todo mensaje cuyo texto contiene "alerta de trading", tolerando las
  variaciones de escritura que RF-03 admite (mayúsculas, tildes) y la de espacios que decidió el
  usuario.
- Ignorar todos los demás mensajes sin efectos secundarios, para que no lleguen ni al
  procesamiento ni al log.

## Functional Requirements

- FR-01: El sistema debe considerar Alerta un mensaje cuyo texto contiene la frase "alerta de
  trading" en cualquier posición: al principio, en el medio o al final (origen: RF-03).
- FR-02: El sistema debe reconocer la frase sin distinguir mayúsculas de minúsculas (origen:
  RF-03).
- FR-03: El sistema debe reconocer la frase sin distinguir letras con tilde o diéresis de las
  mismas letras sin ellas (origen: RF-03).
- FR-04: El sistema debe aceptar entre las palabras de la frase uno o más caracteres de espacio en
  blanco (espacio, tabulación o salto de línea), equivalentes a un espacio (decisión del usuario,
  2026-12-17).
- FR-05: El sistema debe ignorar un mensaje cuyo texto no contiene la frase según FR-01 a FR-04,
  incluido un mensaje sin texto (origen: RF-03).
- FR-06: El sistema debe devolver la decisión (Alerta o ignorado) a quien la pide, sin registrarla
  él mismo en el log, la consola ni el disco (origen: RF-03, "sin procesarlos ni loguearlos").

## Non-Functional Requirements

- NFR-01: La decisión debe ser determinista: el mismo texto produce la misma decisión en el 100 %
  de las evaluaciones, sin depender de reloj, red, disco ni estado previo.
- NFR-02: El tiempo de decisión debe crecer en forma lineal con el largo del texto, sin
  backtracking catastrófico: un texto ASCII de hasta 65 536 caracteres debe decidirse en menos de
  10 ms, y cualquier texto de hasta 65 536 caracteres en menos de 250 ms (decisión del usuario,
  2026-12-17, tras el review asistido por IA: quitar tildes de un texto lleno de ellas cuesta
  decenas de ms y no justifica complicar el filtro).

## Acceptance Criteria

*(EARS — see `.daw/rules/validation-rules.instructions.md` §1 for the five patterns)*

- AC-01 (FR-01): WHEN llega un mensaje cuyo texto empieza con "alerta de trading" (p. ej.
  "alerta de trading BTC entrada 100"), o la contiene al final (p. ej. "va una alerta de
  trading"), THE sistema SHALL considerarlo Alerta.
- AC-02 (FR-01, FR-02, FR-03): WHEN llega un mensaje que contiene "ALERTA DE TRADÍNG" en medio del
  texto (p. ej. "Ojo: ALERTA DE TRADÍNG para hoy"), THE sistema SHALL considerarlo Alerta.
  (Origen: AC-35 de PRD-001.)
- AC-03 (FR-02, FR-03): WHEN llega un mensaje que contiene "Alérta De Trädïng", THE sistema SHALL
  considerarlo Alerta.
- AC-04 (FR-04): WHEN llega un mensaje con las palabras de la frase separadas por varios espacios,
  una tabulación o un salto de línea (p. ej. "alerta   de trading" o "alerta de\ntrading"), THE
  sistema SHALL considerarlo Alerta.
- AC-05 (FR-05): IF llega un mensaje cuyo texto no contiene la frase (p. ej. "buen día a todos",
  "alerta trading" sin "de", o "alertadetrading" sin espacios), THEN THE sistema SHALL ignorarlo.
  (Origen: AC-05 de PRD-001.)
- AC-06 (FR-05): IF llega un mensaje sin texto o con texto vacío, THEN THE sistema SHALL
  ignorarlo.
- AC-07 (FR-05): IF llega un mensaje con un símbolo de formato de WhatsApp entre las palabras de la
  frase (p. ej. "*ALERTA* DE TRADING"), THEN THE sistema SHALL ignorarlo; un mensaje con la frase
  entera dentro del formato (p. ej. "*ALERTA DE TRADING*") SHALL considerarse Alerta (decisión del
  usuario, 2026-12-17).
- AC-08 (FR-06): WHEN el sistema decide sobre un mensaje, sea Alerta o ignorado, THE sistema SHALL
  devolver la decisión a quien la pidió sin escribir en el log, la consola ni el disco.
- AC-09 (NFR-01): WHEN el sistema decide dos veces sobre el mismo texto, THE sistema SHALL devolver
  la misma decisión en ambas.
- AC-10 (NFR-02): WHEN el sistema decide sobre un texto de 65 536 caracteres que no contiene la
  frase, THE sistema SHALL devolver la decisión en menos de 10 ms si el texto es ASCII, y en menos
  de 250 ms si el texto es todo letras con tilde y diéresis (p. ej. "ǘ" repetida), tomando en
  ambos casos el mínimo de 5 evaluaciones.

## Out of Scope

- Quitar los símbolos de formato de WhatsApp (`*`, `_`, `~`) antes de buscar la frase (decisión
  del usuario, 2026-12-17).
- Obtener el texto del mensaje desde WhatsApp: qué parte del mensaje es su texto lo resuelve el
  ticket de conexión con WhatsApp.
- Filtrar por grupo o por remitente autorizado (RF-22).
- Registrar en el log las alertas que pasan el filtro (RF-05, PRD-000).
- Extraer los datos de la alerta del texto o de la imagen (RF-09, RF-16).
- Distinguir negaciones o contexto: "esto no es una alerta de trading" contiene la frase y se
  considera Alerta, como pide RF-03 literalmente.

## Risks and Mitigations

- Riesgo: un mensaje que menciona la frase sin ser una alerta (p. ej. "mañana mando la alerta de
  trading") pasa el filtro → mitigación: es lo que pide RF-03; ese mensaje no trae los datos de
  RF-09 y se rechaza después como "incompleta" (RF-17).
- Riesgo: una alerta real escrita con formato parcial (AC-07) se ignora y nadie se entera, porque
  lo ignorado no se registra → mitigación: queda como decisión explícita en este PRD; si pasa en
  la práctica, se reabre con un ticket que quite el formato.
- Riesgo: textos muy largos degradan el tiempo de respuesta → mitigación: NFR-02 con su criterio
  AC-10, que mide aparte el caso ASCII y el peor caso con tildes.

## Dependencies

- [PRD-001](../../../prd/PRD-001-ingesta-validacion.md): fuente de RF-03 y de los criterios AC-05
  y AC-35.
- Ticket futuro de conexión con WhatsApp: entrega el texto del mensaje y consume esta decisión.
- Ticket futuro de extracción (RF-09, RF-17): rechaza como "incompleta" la Alerta que pasó el
  filtro sin traer los datos (mitigación del primer riesgo).
- No depende de FEAT-001: el filtro corre antes de clasificar la señal.
