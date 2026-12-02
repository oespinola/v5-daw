# Threat model FEAT-001: Dirección y coherencia de la señal

| Field | Value |
|-------|-------|
| Ticket | FEAT-001 |
| Spec | docs/daw/specs/spec-FEAT-001.md |
| Tier | FEATURE |
| Date | 2026-11-18 |

## Components
| Component | Source in the spec |
|---|---|
| `src/domain/signal-direction.ts` | Block 2 |
| `src/domain/signal.ts` | Block 2 |
| `src/domain/rejection.ts` | Block 2 |
| `package.json` + `pnpm-lock.yaml` | Block 1, Block 3 |
| `pnpm-workspace.yaml` | Block 1 (decisions-FEAT-001.md) |
| `vitest.config.ts` (cobertura) | Block 3 |
| `.gitignore` | Block 1 |

## Trust boundaries
- Extracción (futuro, RF-09/RF-17) → dominio: la terna Entrada/SL/TP leída de un mensaje de
  WhatsApp (texto escrito por terceros, o leído por IA desde una imagen) entra a
  `classifySignal` / `directionOf` / `checkTpSide`. En este ticket no hay llamador real; el
  dominio confía en la precondición de precios finitos y > 0 que fija el PRD.
- Registro npm → máquina del desarrollador: `pnpm install` descarga typescript, vitest,
  @types/node, tsx y @vitest/coverage-v8 (Block 3).

## STRIDE analysis
### `src/domain/signal-direction.ts`
- **Spoofing:** no identifica actores; quién envió la alerta lo valida RF-22 en otro ticket.
  Sin superficie aquí.
- **Tampering:** una terna corrupta (NaN, Infinity, ≤ 0) que viole la precondición haría que
  las comparaciones `<`/`>`/`===` den falso y la señal se clasifique con una dirección
  arbitraria, como válida (R-01).
- **Repudiation:** la función no registra nada (FR-08); el registro del veredicto es de RF-05.
  Al ser pura y determinista (NFR-01), el veredicto se puede reproducir desde la terna.
- **Information Disclosure:** no maneja secretos ni datos personales; solo precios públicos de
  mercado.
- **Denial of Service:** tiempo constante, sin bucles ni asignaciones dependientes del input.
- **Elevation of Privilege:** no ejecuta ni evalúa contenido del input; solo compara números.

### `src/domain/signal.ts`
- **Spoofing:** solo tipos (`Side`, `SignalPrices`); no hay actores.
- **Tampering:** tipos de compilación; no existen en tiempo de ejecución.
- **Repudiation:** no aplica: no ejecuta acciones.
- **Information Disclosure:** no contiene datos.
- **Denial of Service:** no ejecuta código en tiempo de ejecución.
- **Elevation of Privilege:** no aplica: no hay permisos que cruzar.

### `src/domain/rejection.ts`
- **Spoofing:** solo un tipo unión de literales; no hay actores.
- **Tampering:** un literal mal codificado (á en NFD en vez de NFC) produciría un motivo que no
  coincide byte a byte con RF-38 y el log futuro lo registraría distinto (R-03).
- **Repudiation:** los motivos son el vocabulario con que RF-05 explicará cada rechazo; que
  sean exactos es lo que permite auditar después.
- **Information Disclosure:** textos fijos, sin datos.
- **Denial of Service:** no ejecuta código en tiempo de ejecución.
- **Elevation of Privilege:** no aplica.

### `package.json` + `pnpm-lock.yaml`
- **Spoofing:** un paquete con nombre parecido (typosquatting) podría instalarse si se tipea
  mal un nombre (R-02).
- **Tampering:** una versión comprometida de una dependencia podría ejecutar código al
  instalarse o al correr los tests (R-02).
- **Repudiation:** el lockfile commiteado deja registro exacto de qué versión se instaló.
- **Information Disclosure:** el código de una dependencia corre con acceso al entorno del
  desarrollador, incluido un futuro `.env` (R-02).
- **Denial of Service:** una caída del registro npm impide instalar; no afecta al sistema en
  ejecución.
- **Elevation of Privilege:** scripts de instalación de dependencias correrían con los
  permisos del usuario (R-02).

### `pnpm-workspace.yaml`
- **Spoofing:** no aplica: no hay actores; es configuración local de pnpm.
- **Tampering:** cambiar `allowBuilds: esbuild: false` a `true` (o agregar otro paquete)
  habilitaría scripts de instalación con permisos del usuario; el archivo está versionado y
  cualquier cambio queda visible en el diff (R-02).
- **Repudiation:** el historial de git registra quién cambió la lista de builds permitidos.
- **Information Disclosure:** no contiene datos ni secretos.
- **Denial of Service:** sin la decisión explícita, pnpm 12 aborta la instalación
  (`ERR_PNPM_IGNORED_BUILDS`); el archivo la evita sin habilitar el script.
- **Elevation of Privilege:** `esbuild: false` deniega el postinstall de esbuild; ningún script
  de instalación corre (R-02).

### `vitest.config.ts` (cobertura)
- **Spoofing:** no aplica: no hay actores.
- **Tampering:** bajar los umbrales de cobertura debilitaría el gate `tests` en silencio; el test
  de configuración de Block 3 fija los valores en 80 (R-05).
- **Repudiation:** el archivo está versionado; cambios a los umbrales quedan en el diff.
- **Information Disclosure:** el reporte de cobertura se genera localmente en `coverage/`, sin
  datos sensibles (código del propio repo); no se publica.
- **Denial of Service:** no aplica en ejecución: solo corre en desarrollo y CI.
- **Elevation of Privilege:** `@vitest/coverage-v8` corre dentro del proceso de tests con los
  permisos del usuario, igual que vitest; cubierto por R-02.

### `.gitignore`
- **Spoofing:** no aplica: no hay actores.
- **Tampering:** sin la entrada `.env`, un archivo con credenciales de Binance o de la IA
  podría commitearse por accidente (R-04).
- **Repudiation:** no aplica.
- **Information Disclosure:** es el control que evita publicar `.env` en el repositorio (R-04).
- **Denial of Service:** no aplica.
- **Elevation of Privilege:** no aplica.

## Data classification
| Data | Class | At rest | In transit |
|---|---|---|---|
| Entrada, SL, TP | public (precios de mercado) | solo en memoria, no se persiste | no sale del proceso |
| Motivo de rechazo | public | solo en memoria, no se persiste | no sale del proceso |
| Credenciales en `.env` (futuro) | credentials | fuera del repositorio vía `.gitignore`; no las toca este ticket | no las toca este ticket |

## Risks and mitigations
| ID | Risk | STRIDE | Likelihood | Impact | Mitigation |
|---|---|---|---|---|---|
| R-01 | Terna fuera de precondición (NaN, Infinity, ≤ 0) clasificada como señal válida con dirección arbitraria, operando dinero real | T | L | H | Guardia de precondición en `directionOf` y `checkTpSide`: si algún precio no es finito y > 0, lanza `RangeError` (error de programación, no motivo de rechazo; respeta FR-08 y el Out of Scope del PRD). Test dedicado en Block 2. |
| R-02 | Dependencia de desarrollo comprometida o typosquatting | T | L | M | Lockfile commiteado; `pnpm install --frozen-lockfile`; pnpm (≥ 10) no ejecuta scripts de instalación de dependencias sin permiso explícito, y `pnpm-workspace.yaml` deniega de forma explícita el de esbuild (`allowBuilds: esbuild: false`); solo 5 dependencias de desarrollo directas, sin dependencias de runtime. |
| R-03 | Motivo con codificación distinta de RF-38 (NFD vs NFC) | T | L | L | Test que compara el motivo contra el literal y contra su `.normalize("NFC")`. |
| R-04 | `.env` commiteado por accidente | I | M | H | Block 1 agrega `.env`, `.env.*` (con `!.env.example`) y `node_modules/` a `.gitignore`; test de Block 1 lo verifica. |
| R-05 | Umbrales de cobertura rebajados sin que nadie lo note | T | L | L | Test de Block 3 fija lines/branches/functions en 80 en `vitest.config.ts`. |

## Supply chain
Cinco dependencias de desarrollo: typescript, vitest, @types/node, tsx y @vitest/coverage-v8
(Block 3, mismo mantenedor que vitest), fijadas por `pnpm-lock.yaml`. El único script de
instalación del árbol (esbuild) está denegado en `pnpm-workspace.yaml`. Ninguna dependencia de runtime en este ticket (whatsapp-web.js, ccxt,
@anthropic-ai/sdk y zod entran cuando una feature las use). Controles en R-02.

## Availability
No hay superficie de red ni proceso en ejecución en este ticket: el dominio es una función pura
de tiempo constante. Los vectores de DoS (WhatsApp, Binance) entran con sus adaptadores.
