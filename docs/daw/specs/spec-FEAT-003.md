# Spec FEAT-003: Dependabot para npm (pnpm) y GitHub Actions

| Field | Value |
|-------|-------|
| Ticket | FEAT-003 |
| PRD | docs/daw/prd/prd-FEAT-003.md |
| Tier | FEATURE |
| Date | 2026-12-18 |
| Spec loops | 2 |
| Loops since last human decision | 2 |

## Summary
Un único archivo nuevo, `.github/dependabot.yml` (formato `version: 2` de Dependabot), con dos
entradas de `updates`: `npm` en `/` (Dependabot maneja pnpm con el ecosistema `npm` y lee el
`pnpm-lock.yaml` de la raíz) y `github-actions` en `/` (cubre `.github/workflows/`). La prueba vive
fuera del repo por decisión del usuario: un script en `.daw-work/` (gitignored) carga el YAML con
PyYAML, verifica cada valor contra los AC y valida el archivo contra el esquema JSON comunitario de
Dependabot (SchemaStore `dependabot-2.0.json`, mantenido por la comunidad, no por GitHub), del que
se guarda una copia fija en `.daw-work/dependabot-2.0.schema.json` para que las corridas no
necesiten red. Ningún otro archivo del producto cambia;
`CHANGELOG.md` se omite a propósito por NFR-02.

## Coverage: PRD → blocks
| Requirement | Covered by |
|---|---|
| FR-01 | Block 1 |
| FR-02 | Block 1 |
| FR-03 | Block 1 |
| FR-04 | Block 1 |
| FR-05 | Block 1 |
| FR-06 | Block 1 |
| FR-07 | Block 1 |
| FR-08 | Block 1 |
| NFR-01 | Strategy: `open-pull-requests-limit: 3` en `npm` y `2` en `github-actions`; Dependabot no abre PRs de version update por encima del límite de cada entrada, así que el total simultáneo es 3 + 2 = 5. Lo verifica `test_limites_prs_abiertos`. |
| NFR-02 | Strategy: el bloque crea solo `.github/dependabot.yml`; el script de prueba va en `.daw-work/` (gitignored); `CHANGELOG.md` no se toca. Lo verifica `test_diff_un_solo_archivo` con `git diff --name-only main...HEAD -- . ':!docs/daw'`. |

## Dependencies between blocks
None — Block 1 stands alone.

## Block 1 — Configuración de Dependabot

**Files**
- `.github/dependabot.yml` (new) — configuración de version updates para `npm` y `github-actions`
- `.daw-work/verify-dependabot-FEAT-003.py` (new, gitignored, fuera del producto) — script de
  prueba que implementa los tests de este bloque

**Logic**
Implementa FR-01 a FR-08 con este contenido:
- `version: 2`.
- Entrada `npm` (FR-01): `package-ecosystem: "npm"`, `directory: "/"`.
- Entrada `github-actions` (FR-02): `package-ecosystem: "github-actions"`, `directory: "/"`.
- Ambas (FR-03): `schedule.interval: "weekly"`, `schedule.day: "monday"`, `schedule.time: "09:00"`,
  `schedule.timezone: "America/Argentina/Buenos_Aires"`.
- `npm` (FR-04, FR-05): `groups.npm-minor-patch.update-types: ["minor", "patch"]`; las major no
  entran en el grupo y Dependabot las abre en PRs individuales.
- FR-06: `open-pull-requests-limit: 3` en `npm` y `2` en `github-actions`.
- FR-07: `commit-message.prefix: "chore(deps)"` en `npm` y `"ci(deps)"` en `github-actions`
  (Dependabot agrega `: ` después de un prefijo que termina en `)`).
- FR-08: `labels: ["dependencies"]` en ambas entradas.

Los AC de comportamiento en el tiempo (AC-01 a AC-10: qué hace Dependabot el lunes) dependen del
servicio de GitHub y no se pueden ejecutar localmente; cada uno se prueba verificando que la
configuración declara exactamente el valor que produce ese comportamiento. AC-11 se cubre en dos
pasos: antes del merge, el esquema de SchemaStore detecta errores de formato y claves desconocidas
(no garantiza que GitHub acepte el archivo); después del merge, la pestaña de Dependabot de GitHub
es la confirmación definitiva (ver Final verification).

**Data model**
- Sin persistencia ni tablas: el único "esquema" es la estructura del archivo `.github/dependabot.yml`,
  definida externamente por `dependabot-2.0.json`. Entidad `update` (2 instancias, una por
  ecosistema), campos y restricciones: `package-ecosystem` (string, not null, enum, único por
  `directory`), `directory` (string, not null, `"/"`), `schedule` (object, not null: `interval`
  enum, `day` enum, `time` `HH:MM`, `timezone` IANA), `open-pull-requests-limit` (int ≥ 0, default 5
  si se omite), `groups` (map opcional, solo en `npm`), `commit-message.prefix` (string ≤ 50),
  `labels` (lista de strings). Sin índices.
- Rollback: borrar `.github/dependabot.yml` (revertir el commit) desactiva las version updates; los
  PRs ya abiertos por Dependabot se cierran a mano. No hay datos que migrar.

**Input validation**
- El archivo lo lee GitHub; su entrada es el propio YAML. Validado contra la copia fija del esquema de
  SchemaStore `dependabot-2.0.json`: `version` igual a 2; `package-ecosystem` dentro del enum (`npm`,
  `github-actions`); `schedule.interval` en el enum (`weekly`); `schedule.day` en el enum de días;
  `schedule.time` con formato `HH:MM`; `open-pull-requests-limit` entero ≥ 0; `commit-message.prefix`
  string de máximo 50 caracteres; sin claves desconocidas.

**Error handling**
- YAML inválido o clave desconocida — el esquema de SchemaStore lo rechaza; el script termina con código
  ≠ 0 nombrando la ruta del error, y GitHub mostraría el error en la pestaña de Dependabot sin abrir
  PRs (AC-11).
- Valor incorrecto respecto del PRD (día, hora, zona, límite, prefijo, grupo o etiqueta distinto) —
  el script termina con código ≠ 0 nombrando el campo y el valor esperado.

**Required tests**
- [ ] test_npm_raiz — validates AC-01: hay una entrada `npm` con `directory: "/"` y el único
      `pnpm-lock.yaml` del repo está en la raíz.
- [ ] test_actions_raiz — validates AC-02: hay una entrada `github-actions` con `directory: "/"`.
- [ ] test_horario_lunes_0900 — validates AC-03: ambas entradas tienen `weekly`, `monday`, `09:00`,
      `America/Argentina/Buenos_Aires`.
- [ ] test_grupo_minor_patch — validates AC-04: `npm` tiene un único grupo con `update-types`
      exactamente `minor` y `patch`.
- [ ] test_major_fuera_del_grupo — validates AC-05: ningún grupo incluye `major`.
- [ ] test_limites_prs_abiertos — validates AC-06, AC-07 y NFR-01: límites 3 (`npm`) y 2
      (`github-actions`), suma 5.
- [ ] test_prefijo_npm — validates AC-08: prefijo `chore(deps)` en `npm`.
- [ ] test_prefijo_actions — validates AC-09: prefijo `ci(deps)` en `github-actions`.
- [ ] test_etiqueta_dependencies — validates AC-10: ambas entradas tienen `labels: [dependencies]`.
- [ ] test_esquema_schemastore — validates AC-11 (parte local): el archivo valida contra la copia
      fija de `dependabot-2.0.json`, sin red.
- [ ] test_esquema_invalido_rechazado — sad path: una copia con una clave desconocida es rechazada
      por el esquema (error inválido detectado antes del merge).
- [ ] test_valor_incorrecto_rechazado — sad path: una copia con `day: "tuesday"` hace fallar la
      verificación de valores con error nombrando el campo.
- [ ] test_diff_un_solo_archivo — validates NFR-02: fuera de `docs/daw/`, la rama agrega solo
      `.github/dependabot.yml`.

**Completion criterion**
`python3 -I .daw-work/verify-dependabot-FEAT-003.py` corre los 13 tests, todos pasan, y termina con
código 0; `git diff --name-only main...HEAD -- . ':!docs/daw'` lista solo `.github/dependabot.yml`.

## Final verification
`validate_spec.py --tier FEATURE` pasa sobre este documento; el script de verificación pasa sus 13
tests; `pnpm typecheck` y `pnpm test` siguen pasando sin cambios (el bloque no toca código); y tras
el merge, la pestaña Insights → Dependency graph → Dependabot de GitHub muestra las dos entradas sin
errores.
