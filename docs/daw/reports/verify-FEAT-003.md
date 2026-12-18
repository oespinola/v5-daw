# Verification FEAT-003

Ronda 1 de VERIFY. Verificación cruzada por `daw-module-verifier`, que no escribió el código. Los
tests viven fuera del repo por decisión del usuario (`python3 -I .daw-work/verify-dependabot-FEAT-003.py`,
13/13); la cobertura de la tabla es la de la suite del proyecto, que no cambió.

| Field | Value |
|---|---|
| Module | .github/dependabot.yml |
| Line coverage | 100% |
| Branch coverage | 100% |
| Function coverage | 100% |
| Coverage floor | 80% (method default — .daw/rules/testing.instructions.md) |
| Lint | no hay linter configurado; `pnpm typecheck` (`tsc --noEmit`) — limpio, 0 errores |

## Acceptance criteria
- ✅ AC-01 — `test_npm_raiz` (.github/dependabot.yml:3-4; único pnpm-lock.yaml trackeado, en la raíz)
- ✅ AC-02 — `test_actions_raiz` (.github/dependabot.yml:21-22)
- ✅ AC-03 — `test_horario_lunes_0900` (.github/dependabot.yml:5-9 y 23-27)
- ✅ AC-04 — `test_grupo_minor_patch` (.github/dependabot.yml:11-15)
- ✅ AC-05 — `test_major_fuera_del_grupo`
- ✅ AC-06 — `test_limites_prs_abiertos` (.github/dependabot.yml:10)
- ✅ AC-07 — `test_limites_prs_abiertos` (.github/dependabot.yml:28)
- ✅ AC-08 — `test_prefijo_npm` (.github/dependabot.yml:16-17)
- ✅ AC-09 — `test_prefijo_actions` (.github/dependabot.yml:29-30)
- ✅ AC-10 — `test_etiqueta_dependencies` (.github/dependabot.yml:18-19 y 31-32)
- ✅ AC-11 — `test_esquema_schemastore`, `test_esquema_invalido_rechazado`, `test_valor_incorrecto_rechazado` (parte local; la pestaña de Dependabot se confirma después del merge)

## Spec blocks
- ✅ Block 1 — los 13 Required tests existen con su nombre y pasan: `test_npm_raiz`, `test_actions_raiz`, `test_horario_lunes_0900`, `test_grupo_minor_patch`, `test_major_fuera_del_grupo`, `test_limites_prs_abiertos`, `test_prefijo_npm`, `test_prefijo_actions`, `test_etiqueta_dependencies`, `test_esquema_schemastore`, `test_esquema_invalido_rechazado`, `test_valor_incorrecto_rechazado`, `test_diff_un_solo_archivo`

## Tests
- ✅ Sad-path tests: `test_esquema_invalido_rechazado` (clave desconocida rechazada, nombra `updates/0`) y `test_valor_incorrecto_rechazado` (`day: "tuesday"` rechazado, nombra el campo y 'monday')
- NFR-01: límites 3 + 2 = 5 (`test_limites_prs_abiertos`). NFR-02: `git diff --name-only main...HEAD -- . ':!docs/daw'` es exactamente `.github/dependabot.yml` (`test_diff_un_solo_archivo`).
- Regresión: `pnpm test` 29/29 y `pnpm typecheck` limpio.

## Warnings
- ⚠️ W-VER-03 — la verificación no es de mundo cerrado: seis claves válidas para el esquema que hoy no están en el archivo (`applies-to`, `dependency-type` o `patterns` en el grupo, `ignore` de semver-major, `allow`, `prefix-development`) pasarían los 13 tests y romperían AC-01, AC-04, AC-05 u AC-08. No es un defecto actual: el archivo tiene exactamente las claves de la spec; falta protección contra regresiones futuras.
- ⚠️ W-VER-03 — `test_diff_un_solo_archivo` depende del entorno (ref local `main`, ningún archivo extra sin trackear, excepción de `AGENTS.md`) y no se puede re-correr después del merge. Aprobado en decisions-FEAT-003.md.
- ⚠️ Los checkboxes de Required tests de la spec quedan en `[ ]` porque la spec aprobada está sellada; se juzgó por la existencia de los tests. Pendiente después del merge: la pestaña de Dependabot sin errores (AC-11) y que Dependabot soporte `pnpm@12.9.1` con `lockfileVersion '9.0'`.

Result: PASSED
