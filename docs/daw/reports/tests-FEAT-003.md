# Test run FEAT-003

Alcance: cierre del Block 1/1 (configuración de Dependabot). Dos corridas.

1. Tests del bloque, fuera del repo por decisión del usuario (sin dependencias nuevas, NFR-02):
   `python3 -I .daw-work/verify-dependabot-FEAT-003.py` (PyYAML 6.0.1 + jsonschema 4.10.3, copia
   fija del esquema de SchemaStore, sin red) — 13/13, exit 0, también después del commit `a532cfe`.
   Evidencia TDD (implementador, verificada por el module-verifier): sin `.github/dependabot.yml`
   los 13 tests fallaron (exit 1); el verificador además aplicó 21 mutaciones al YAML y ninguna
   sobrevivió.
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
