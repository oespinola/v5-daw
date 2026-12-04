# SignalBridge

Puente de alertas de trading: lee alertas de un grupo de WhatsApp, las valida y las carga como
órdenes long/short (entrada límite, SL y TP) en Binance Futuros USDS-M. Requisitos en `prd/`.

## Stack

- Node.js 22 LTS + TypeScript (strict, ESM con `NodeNext`), ejecutado con `tsx`, sin build.
- pnpm como gestor de paquetes: `pnpm install`.
- Dependencias: `whatsapp-web.js` (WhatsApp), `ccxt` (Binance), `@anthropic-ai/sdk` (lectura de
  imagen, opcional), `zod` (config) y `node:sqlite` (almacenamiento local).
- Tests con Vitest en `test/**/*.test.ts`: `pnpm test` (`vitest run`), sin red ni credenciales.
- Cobertura: `pnpm test:coverage` (umbral 80% en `vitest.config.ts`).
- Tipos: `pnpm typecheck` (`tsc --noEmit`).
- Arranque: `pnpm dev` (DRY, Binance Demo) y `pnpm start` (LIVE, producción).

## Architecture conventions

- Hexagonal: reglas del PRD en `src/domain/` como funciones puras y tipadas, sin I/O; todo lo
  externo (WhatsApp, Binance, Claude, disco, reloj) en `src/adapters/` detrás de interfaces de
  `src/ports.ts`.
- Orquestación en `src/pipeline.ts` (un mensaje a la vez) y `src/app.ts` (arranque).
- Tests en `test/unit/` (uno por módulo) y `test/integration/`; cada puerto tiene su fake en
  `test/fakes/`. El tiempo siempre entra por el puerto `Clock`.
- Extracción: regex primero; Claude solo completa lo que falta, aislado en su adaptador.
- Ante dato faltante o dudoso, se rechaza la alerta con un único motivo (orden de RF-38); nunca
  se inventa un valor.
- Ninguna posición queda sin SL y TP: si falla alguno, cierre a mercado.
- Credenciales solo por variables de entorno (`.env`, no se commitea); DRY y LIVE usan variables
  distintas.

## Domain glossary

- **Alerta**: mensaje del grupo que contiene "alerta de trading"; los demás se ignoran.
- **Ticker / Símbolo**: el activo como lo escribe la alerta (`PEPE`) / el contrato perpetuo de
  Binance al que se mapea (`PEPEUSDT` o `1000PEPEUSDT`).
- **Entrada, SL, TP**: precio de entrada, stop loss y take profit. LONG si SL < Entrada, SHORT si
  SL > Entrada.
- **Riesgo R**: USDT que se arriesgan por operación; cantidad = R / |Entrada − SL|.
- **Nocional**: cantidad × Entrada, en USDT.
- **Ranking top 3**: los 3 mayores ganadores y perdedores de 24 h; esos símbolos no se operan.
- **Operación**: la alerta cargada en Binance; pasa por pendiente, con ejecución y abierta.
- **Completa**: entrada con ejecución y SL y TP aceptados por Binance.
- **Cierre de emergencia**: cierre a mercado porque el SL o el TP no se pudo colocar.
- **Cupo**: lugar que ocupa una operación en los límites de posiciones y capital.
- **Reconciliación**: al arrancar, comparar el estado local con Binance y retomar lo pendiente.
- **Modo DRY / LIVE**: Binance Demo Trading (sin dinero real) / producción (dinero real).

<!-- BEGIN DAW (managed by DAW — do not edit by hand) -->
# DAW — Dilux Agentic Workflow

This repo uses **DAW**: an agent-driven development pipeline with the phases
`CLASSIFY → DEFINE → PLAN → CODE → VERIFY → CLOSEOUT`.

Before answering, read `.daw/orchestrator.md` and run its Boot Sequence. It is a strict state
machine: it decides what you are allowed to do based on the phase recorded in `.daw-state.json`.

The project's own context — stack, architecture, domain — is elsewhere in this file. It lives here,
in `AGENTS.md`, and not in any one tool's file, on purpose: it is tool-agnostic and comes along
unchanged when the pipeline is ported to another agent.
<!-- END DAW -->
