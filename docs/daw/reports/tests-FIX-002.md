# Test run FIX-002

Alcance: QUICK-FIX de 3 líneas en `.github/dependabot.yml`. Dos corridas.

1. Tests del fix, fuera del repo como en FEAT-003: `python3 -I .daw-work/verify-FIX-002.py` —
   14/14, exit 0. Incluye `test_ignore_types_node_major` (regresión), `test_ignore_esquema_valido`
   y los tests de FEAT-003 salvo `test_diff_un_solo_archivo`, que describe la rama de FEAT-003.
   Evidencia TDD: antes del cambio, `test_ignore_types_node_major` falló con
   `npm.ignore esperado: solo @types/node semver-major; encontrado None` (13 passed, 1 failed,
   exit 1); después del cambio pasa.
2. Regresión de la suite del proyecto (no cambió código): la tabla de abajo.

| Field | Value |
|---|---|
| Runner | vitest 5.1.2 + @vitest/coverage-v8 5.1.2 |
| Command | `pnpm test:coverage` (`vitest run --coverage`) |
| Total | 29 |
| Passed | 29 |
| Failed | 0 |
| Skipped | 0 |
| Line coverage | 100% |
| Branch coverage | 100% |
| Function coverage | 100% |
| Coverage floor | 80% (method default — .daw/rules/testing.instructions.md) |
| Lint | no hay linter configurado; `pnpm typecheck` (`tsc --noEmit`) — limpio, 0 errores |

## Failures
(none)

## Skips
(none)
