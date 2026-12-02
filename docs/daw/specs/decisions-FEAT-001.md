# Decisiones de implementación — FEAT-001

Formato: decisión — quién la aprobó — fecha — bloque.

- `pnpm-workspace.yaml` con `allowBuilds: esbuild: false` (no figura en la spec): pnpm 12.9.1 falla con `ERR_PNPM_IGNORED_BUILDS` sin una decisión explícita; `false` deniega el postinstall de esbuild (R-02) y el binario llega por `@esbuild/*` — usuario — 2026-12-02 — Block 1
- `.gitignore` agrega `.env.*` y `!.env.example` además de `.env` (más estricto que la spec; R-04, DRY/LIVE usan variables distintas) — usuario — 2026-12-02 — Block 1
- `tsconfig.json` sin `skipLibCheck` (exactamente lo que lista la spec; typecheck pasa sin él) — usuario — 2026-12-02 — Block 1
- `@types/node` fijado en `^22`, para coincidir con Node 22 LTS del Stack (sin fijar se instalaba 26.x) — usuario — 2026-12-02 — Block 1
- TypeScript 7.0.2 (compilador nativo) aceptado; la spec no fija versión y `tsc --noEmit` funciona con el tsconfig de la spec — usuario — 2026-12-02 — Block 1
- Los tests de AC-06 (sin escritura) y AC-07 (determinismo) también verifican el veredicto real, para que un stub silencioso no los pase — usuario — 2026-12-02 — Block 2
- El mensaje del `RangeError` (R-01) está en inglés y nombra el parámetro: `<param> must be a finite number > 0, got <value>`; es un error de programación, no un mensaje al usuario — usuario — 2026-12-02 — Block 2
- El test de R-01 cubre además `-Infinity` y verifica que `classifySignal` propaga el `RangeError` — usuario — 2026-12-02 — Block 2
- Los tipos de retorno de `directionOf`, `checkTpSide` y `DirectionVerdict` usan campos `readonly` (más estrictos que la spec, asignables por los llamadores) — usuario — 2026-12-02 — Block 2
- Comportamiento aceptado: con SL igual a la Entrada, `classifySignal` rechaza sin validar el TP, así que `{100, 100, NaN}` devuelve "SL igual a la Entrada" en vez de lanzar `RangeError`; la guarda es por función (spec) y la precondición de precios válidos pertenece a la extracción (PRD) — usuario — 2026-12-02 — Block 2
- El test de Block 3 exige que `@vitest/coverage-v8` y `vitest` tengan el mismo specifier de versión (más estricto que "misma versión mayor" de la spec), porque coverage-v8 declara un peer exacto sobre vitest — usuario — 2026-12-02 — Block 3
- `coverage/` va en `.gitignore` junto a las entradas de Block 1, antes del bloque administrado por DAW (la spec no fija la posición) — usuario — 2026-12-02 — Block 3
