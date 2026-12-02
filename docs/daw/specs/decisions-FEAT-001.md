# Decisiones de implementación — FEAT-001

Formato: decisión — quién la aprobó — fecha — bloque.

- `pnpm-workspace.yaml` con `allowBuilds: esbuild: false` (no figura en la spec): pnpm 12.9.1 falla con `ERR_PNPM_IGNORED_BUILDS` sin una decisión explícita; `false` deniega el postinstall de esbuild (R-02) y el binario llega por `@esbuild/*` — usuario — 2026-12-02 — Block 1
- `.gitignore` agrega `.env.*` y `!.env.example` además de `.env` (más estricto que la spec; R-04, DRY/LIVE usan variables distintas) — usuario — 2026-12-02 — Block 1
- `tsconfig.json` sin `skipLibCheck` (exactamente lo que lista la spec; typecheck pasa sin él) — usuario — 2026-12-02 — Block 1
- `@types/node` fijado en `^22`, para coincidir con Node 22 LTS del Stack (sin fijar se instalaba 26.x) — usuario — 2026-12-02 — Block 1
- TypeScript 7.0.2 (compilador nativo) aceptado; la spec no fija versión y `tsc --noEmit` funciona con el tsconfig de la spec — usuario — 2026-12-02 — Block 1
