# Spec FEAT-001: Dirección y coherencia de la señal

| Field | Value |
|-------|-------|
| Ticket | FEAT-001 |
| PRD | docs/daw/prd/prd-FEAT-001.md |
| Tier | FEATURE |
| Date | 2026-11-18 |
| Spec loops | 4 |
| Loops since last human decision | 0 |

## Summary
Primer código del repositorio. El Block 1 crea la base TypeScript (pnpm, tsconfig strict
NodeNext, Vitest) sin dependencias de runtime. El Block 2 agrega al dominio tres funciones puras
según ADR-001: `directionOf(entry, sl)`, `checkTpSide(side, entry, tp)` y `classifySignal(prices)`,
que las compone. Cada rechazo vuelve como resultado tipado `{ ok: false, reason }`, con el texto
literal de RF-38. No hay puertos, adaptadores ni log en este ticket.

Cada test requerido lleva un identificador `test_xxx`; el título del `it(...)` correspondiente
empieza con ese identificador (re-entrada desde VERIFY, 2026-12-02: F-VER-06 traza los tests por
identificador; decisión del usuario).

Glosario en código: `entry` = Entrada; `sl` / `tp` = SL / TP; `SignalPrices` = la terna
Entrada/SL/TP de una Alerta; `Side` = LONG/SHORT.

Diferidos a propósito: scripts `pnpm dev` / `pnpm start`, `src/ports.ts`, `src/pipeline.ts`,
`src/app.ts` y `test/fakes/`. Todos dependen de puertos o de arranque, y esta funcionalidad es pura.

## Coverage: PRD → blocks
| Requirement | Covered by |
|---|---|
| FR-01 | Block 2 |
| FR-02 | Block 2 |
| FR-03 | Block 2 |
| FR-04 | Block 2 |
| FR-05 | Block 2 |
| FR-06 | Block 2 |
| FR-07 | Block 2 |
| FR-08 | Block 2 |
| NFR-01 | Strategy: funciones puras en `src/domain/` sin imports de `node:*`, reloj ni estado de módulo; test de doble evaluación (AC-07) en Block 2 |
| AC-01 … AC-07 | Block 2 (ver Required tests) |
| Base del proyecto (habilita todo lo anterior) | Block 1 |
| Medición de cobertura (gate `tests`, F-TEST-04) | Block 3 |

## Dependencies between blocks
Block 2 depende de Block 1 (necesita TypeScript y Vitest instalados). Block 3 depende de Block 1
(configuración de Vitest) y mide el código de `src/` que agrega Block 2. Orden: 1 → 2 → 3.

## Block 1 — Base del proyecto

**Files**
- `package.json` (new): `"type": "module"`, `engines.node` `>=22`, `packageManager` pnpm;
  scripts `test` = `vitest run`, `typecheck` = `tsc --noEmit`; devDependencies typescript,
  vitest, @types/node, tsx. Sin dependencias de runtime.
- `pnpm-lock.yaml` (new): generado por `pnpm install` y commiteado.
- `tsconfig.json` (new): `strict: true`, `module` y `moduleResolution` `NodeNext`, `target`
  `ES2023`, `noEmit: true`, `verbatimModuleSyntax: true`, `types: ["node"]`; `include` cubre
  `src`, `test` y `vitest.config.ts`. Los imports relativos llevan extensión `.js`.
- `vitest.config.ts` (new): `include: ["test/**/*.test.ts"]`.
- `.gitignore` (modified): agrega `node_modules/` y `.env` (mitigación R-04), sin tocar el
  bloque administrado por DAW.
- `test/unit/project-config.test.ts` (new): verifica la configuración anterior.

**Logic**
Deja el repositorio en el Stack declarado en AGENTS.md: `pnpm install`, `pnpm test` y
`pnpm typecheck` funcionan. Instalación con `pnpm install --frozen-lockfile` una vez que el
lockfile existe (mitigación R-02).

**Error handling**
- Sin condiciones de error propias: es configuración estática, no recibe input en ejecución.

**Required tests**
- [ ] `test_tsconfig_strict_nodenext` — tsconfig es strict y usa NodeNext con verbatimModuleSyntax — base del Stack
- [ ] `test_package_scripts_sin_runtime` — package.json declara los scripts `test` = `vitest run` y `typecheck` = `tsc --noEmit` y ninguna dependencia de runtime — base del Stack
- [ ] `test_gitignore_env_node_modules` — .gitignore ignora `.env` y `node_modules/` — mitigación R-04

**Completion criterion**
`pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test` terminan con código 0, y los
tres tests de `project-config.test.ts` pasan.

## Block 2 — Dirección y coherencia en el dominio

**Files**
- `src/domain/signal.ts` (new): `export type Side = "LONG" | "SHORT"`;
  `export type SignalPrices = { entry: number; sl: number; tp: number }`. Tipo compartido para
  futuros módulos (órdenes, riesgo, cierre).
- `src/domain/rejection.ts` (new):
  `export type RejectionReason = "SL igual a la Entrada" | "TP inválido"`. Literales exactos de
  RF-38, archivo en UTF-8 NFC (mitigación R-03).
- `src/domain/signal-direction.ts` (new):
  - `directionOf(entry: number, sl: number): { ok: true; side: Side } | { ok: false; reason: "SL igual a la Entrada" }`
  - `checkTpSide(side: Side, entry: number, tp: number): { ok: true } | { ok: false; reason: "TP inválido" }`
  - `classifySignal(p: SignalPrices): DirectionVerdict`, donde
    `DirectionVerdict = { ok: true; side: Side } | { ok: false; reason: RejectionReason }`.
- `test/unit/signal-direction.test.ts` (new).

**Logic**
- `directionOf`: `sl === entry` → rechazo "SL igual a la Entrada" (FR-03); `sl < entry` → LONG
  (FR-01); `sl > entry` → SHORT (FR-02).
- `checkTpSide`: LONG con `tp <= entry` o SHORT con `tp >= entry` → rechazo "TP inválido"
  (FR-04, FR-05); si no, ok.
- `classifySignal`: llama a `directionOf`; si rechaza, devuelve ese único motivo sin evaluar el TP
  (FR-06). Si no, llama a `checkTpSide`; si rechaza, devuelve "TP inválido"; si no, devuelve
  `{ ok: true, side }` (FR-07).
- Ninguna función escribe en log, consola ni disco; el resultado vuelve al llamador (FR-08).
- Guardia de precondición (mitigación R-01 del threat model, aprobada por el usuario el
  2026-11-18): `directionOf` y `checkTpSide` verifican que cada precio sea finito y > 0 y, si
  no, lanzan `RangeError`. Es un error de programación por precondición rota, no un motivo de
  rechazo. No agrega valores a `RejectionReason` y respeta el Out of Scope del PRD.

**Data model**
- Sin persistencia: solo tipos en memoria, sin tablas, archivos ni migraciones (rollback trivial:
  revertir el commit).
- `SignalPrices`: `entry`, `sl`, `tp` de tipo `number`, los tres obligatorios (not null), finitos
  y > 0 por precondición; inmutables (`readonly`).
- `Side`: unión cerrada `"LONG" | "SHORT"`, sin valor por defecto.
- `RejectionReason`: unión cerrada de literales exactos de RF-38, UTF-8 NFC, sin valor por defecto.
- `DirectionVerdict`: unión discriminada por `ok`; `ok: true` lleva `side` obligatorio y ningún
  `reason`; `ok: false` lleva exactamente un `reason` obligatorio y ningún `side`.

**Input validation**
- `entry`, `sl`, `tp`: `number` finito y > 0 (precondición del PRD, garantizada por la
  extracción). Una violación lanza `RangeError` con el nombre del parámetro.
- `side`: `"LONG" | "SHORT"`, restringido por el tipo.

**Error handling**
- Precio no finito o ≤ 0 (precondición rota) → `RangeError` con el nombre del parámetro; no se
  devuelve veredicto.
- SL igual a la Entrada → `{ ok: false, reason: "SL igual a la Entrada" }`, sin evaluar el TP.
- TP del lado incorrecto → `{ ok: false, reason: "TP inválido" }`.

**Required tests**
- [ ] `test_ac01_long` — LONG cuando SL < Entrada y TP > Entrada (100/95/110) — validates AC-01
- [ ] `test_ac02_tp_invalido_long` — TP inválido rechazado en LONG con TP = Entrada y con TP < Entrada (100/95/100, 100/95/90) — validates AC-02
- [ ] `test_ac03_short` — SHORT cuando SL > Entrada y TP < Entrada (100/105/90) — validates AC-03
- [ ] `test_ac04_tp_invalido_short` — TP inválido rechazado en SHORT con TP = Entrada y con TP > Entrada (100/105/100, 100/105/110) — validates AC-04
- [ ] `test_ac05_sl_igual_entrada_rechazado` — SL igual a la Entrada rechazado con único motivo, sea cual sea el TP (100/100/110, 100/100/100) — validates AC-05
- [ ] `test_ac06_sin_escritura` — sin escritura: spy sobre `console.*` sin llamadas, y los archivos de `src/domain/` no importan `node:*` — validates AC-06
- [ ] `test_ac07_determinista` — misma terna evaluada dos veces devuelve resultados iguales — validates AC-07
- [ ] `test_adr001_funciones_separadas` — `directionOf` y `checkTpSide` se pueden invocar por separado con los mismos resultados — ADR-001
- [ ] `test_r01_precio_invalido_rangeerror` — precio inválido (NaN, Infinity, 0, negativo) lanza RangeError — mitigación R-01
- [ ] `test_r03_motivos_nfc` — motivos iguales a su forma NFC — mitigación R-03

**Completion criterion**
Los 10 tests de `signal-direction.test.ts` pasan junto con los de Block 1, y `pnpm typecheck`
termina con código 0.

## Block 3 — Medición de cobertura

Re-entrada desde CODE (2026-12-02): el gate `tests` exige cobertura de líneas, branches y
funciones (F-TEST-04) y la spec no declaraba con qué medirla. El usuario decidió commitear el
Block 1 y volver a PLAN para agregarla antes de seguir.

**Files**
- `package.json` (modified): agrega la devDependency `@vitest/coverage-v8` (misma versión mayor
  que `vitest`) y el script `test:coverage` = `vitest run --coverage`. Sigue sin dependencias de
  runtime.
- `pnpm-lock.yaml` (modified): regenerado por `pnpm install` y commiteado (mitigación R-02).
- `vitest.config.ts` (modified): `coverage` con `provider: "v8"`, `include: ["src/**/*.ts"]` y
  `thresholds` de 80 para `lines`, `branches` y `functions` (piso por defecto del método,
  `.daw/rules/testing.instructions.md`; el proyecto no declara uno propio).
- `.gitignore` (modified): agrega `coverage/`, el reporte que genera la medición, sin tocar el
  bloque administrado por DAW.
- `test/unit/project-config.test.ts` (modified): agrega los tests de este bloque.

**Logic**
`pnpm test:coverage` corre la suite y reporta las tres métricas sobre `src/`. Si alguna queda
por debajo de 80, Vitest termina con código distinto de 0. `pnpm test` no cambia.

**Error handling**
- Sin condiciones de error propias: es configuración estática, no recibe input en ejecución.

**Required tests**
- [ ] `test_package_test_coverage` — package.json declara `test:coverage` = `vitest run --coverage` y `@vitest/coverage-v8` como devDependency, sin dependencias de runtime — habilita F-TEST-04
- [ ] `test_gitignore_coverage` — .gitignore ignora `coverage/` — el reporte de cobertura no se commitea
- [ ] `test_vitest_coverage_umbrales` — vitest.config.ts usa provider v8 sobre `src/**/*.ts` con umbrales de 80 en lines, branches y functions — piso de cobertura

**Completion criterion**
`pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:coverage` terminan con código 0,
los tests de Block 1, Block 2 y Block 3 pasan, y la salida muestra cobertura de líneas, branches y
funciones de `src/` igual o mayor a 80.

## Final verification
- `pnpm typecheck` y `pnpm test:coverage` en verde, sin red ni credenciales, con cobertura ≥ 80 en
  líneas, branches y funciones.
- AC-01 a AC-07 trazados a tests del Block 2.
- `validate_spec.py --tier FEATURE` y `validate_threat.py --spec docs/daw/specs/spec-FEAT-001.md`
  en PASSED.
