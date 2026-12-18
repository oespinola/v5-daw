# PRD FEAT-003: Dependabot para npm (pnpm) y GitHub Actions

| Field | Value |
|-------|-------|
| Ticket | FEAT-003 |
| Tracker | none |
| Date | 2026-12-18T02:05:00Z |
| PRD loops | 0 |
| Loops since last human decision | 0 |

## Context and Problem
Las dependencias del proyecto (paquetes de Node gestionados con pnpm) y las acciones que usa el CI
se actualizan hoy a mano, cuando alguien se acuerda. Eso deja versiones viejas, con parches de
seguridad y correcciones sin aplicar, y nadie se entera hasta que algo falla. El usuario quiere que
GitHub proponga esas actualizaciones solo, como pull requests revisables, sin que el volumen de PRs
se vuelva ruido.

## Goals
- Recibir propuestas de actualización periódicas para las dependencias de paquetes y para las
  acciones del CI, como pull requests que el CI existente valida.
- Mantener el volumen bajo y predecible: un día y hora fijos, pocos PRs abiertos a la vez y las
  actualizaciones de bajo riesgo juntas en un solo PR.
- Que cada PR se reconozca a simple vista por su etiqueta y su mensaje de commit.

## Functional Requirements
- FR-01: El repositorio declara la revisión automática de actualizaciones para las dependencias de
  paquetes, tomando el manifiesto y el lockfile de la raíz del repositorio.
- FR-02: El repositorio declara la revisión automática de actualizaciones para las acciones usadas
  en los workflows de CI.
- FR-03: Ambas revisiones corren una vez por semana, los lunes a las 09:00 hora de
  America/Argentina/Buenos_Aires.
- FR-04: Las actualizaciones minor y patch de las dependencias de paquetes se proponen juntas en un
  único PR por corrida.
- FR-05: Cada actualización major de una dependencia de paquetes se propone en su propio PR, separada
  del grupo minor/patch.
- FR-06: Los PRs de actualización abiertos al mismo tiempo no superan 3 para dependencias de
  paquetes y 2 para acciones.
- FR-07: Los commits de los PRs de dependencias de paquetes empiezan con `chore(deps)` y los de
  acciones con `ci(deps)`.
- FR-08: Todo PR de actualización lleva la etiqueta `dependencies`.

## Non-Functional Requirements
- NFR-01: Como máximo 5 PRs de actualización de versión abiertos simultáneamente entre ambos
  ecosistemas (3 + 2).
- NFR-02: El cambio agrega exactamente 1 archivo de configuración y no modifica ningún otro archivo
  del proyecto (código, manifiesto, lockfile ni workflows).

## Acceptance Criteria
*(EARS — see `.daw/rules/validation-rules.instructions.md` §1 for the five patterns)*

- AC-01 (FR-01): WHEN llega la corrida semanal, THE servicio de actualizaciones SHALL evaluar las
  dependencias declaradas en el manifiesto y el lockfile de la raíz del repositorio.
- AC-02 (FR-02): WHEN llega la corrida semanal, THE servicio de actualizaciones SHALL evaluar las
  acciones referenciadas en los workflows de CI del repositorio.
- AC-03 (FR-03): WHEN es lunes a las 09:00 en America/Argentina/Buenos_Aires, THE servicio de
  actualizaciones SHALL iniciar la revisión de ambos ecosistemas, y en ningún otro día ni hora.
- AC-04 (FR-04): WHEN una corrida encuentra varias actualizaciones minor o patch de dependencias de
  paquetes, THE servicio de actualizaciones SHALL proponerlas todas en un único PR.
- AC-05 (FR-05): WHEN una corrida encuentra una actualización major de una dependencia de paquetes,
  THE servicio de actualizaciones SHALL proponerla en un PR propio, fuera del PR agrupado.
- AC-06 (FR-06): IF ya hay 3 PRs de actualización de dependencias de paquetes abiertos, THEN THE
  servicio de actualizaciones SHALL no abrir otro de ese ecosistema hasta que alguno se cierre.
- AC-07 (FR-06): IF ya hay 2 PRs de actualización de acciones abiertos, THEN THE servicio de
  actualizaciones SHALL no abrir otro de ese ecosistema hasta que alguno se cierre.
- AC-08 (FR-07): WHEN se abre un PR de dependencias de paquetes, THE servicio de actualizaciones
  SHALL usar un mensaje de commit que empiece con `chore(deps)`.
- AC-09 (FR-07): WHEN se abre un PR de acciones, THE servicio de actualizaciones SHALL usar un
  mensaje de commit que empiece con `ci(deps)`.
- AC-10 (FR-08): WHEN se abre cualquier PR de actualización, THE servicio de actualizaciones SHALL
  aplicarle la etiqueta `dependencies`.
- AC-11 (FR-01): IF la configuración tiene un error de formato o un valor inválido, THEN THE
  servicio de actualizaciones SHALL reportarlo en la pestaña de Dependabot del repositorio y no
  abrir PRs, y el error se detecta validando el archivo antes del merge.

## Out of Scope
- Actualizaciones de seguridad (alertas): mantienen su comportamiento y su límite por defecto.
- Merge automático de los PRs de actualización.
- Agrupar las actualizaciones de acciones.
- Cambiar el workflow de CI, el manifiesto, el lockfile o cualquier otro archivo existente.
- Ignorar o fijar dependencias puntuales.

## Risks and Mitigations
- R-01: Una actualización major rompe el build. Mitigación: las major van en PRs separados y el CI
  (typecheck + tests) corre en cada PR antes de cualquier merge.
- R-02: El límite cuenta PRs abiertos, no por semana; si nadie los revisa, las actualizaciones se
  frenan. Mitigación: queda documentado; se revisan los PRs cada semana.
- R-03: El grupo minor/patch mezcla muchos cambios en un PR; si falla, cuesta aislar la causa.
  Mitigación: el usuario lo aceptó a cambio de menos ruido; se puede cerrar el grupo y actualizar a
  mano la dependencia culpable.

## Dependencies
- Dependabot habilitado en el repositorio de GitHub (version updates).
- El workflow de CI existente (`.github/workflows/ci.yml`), que valida cada PR.
- Lockfile de pnpm en la raíz del repositorio (verificado: único `pnpm-lock.yaml`, en la raíz).
