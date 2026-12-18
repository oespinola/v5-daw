# Threat model FEAT-003: Dependabot para npm (pnpm) y GitHub Actions

| Field | Value |
|-------|-------|
| Ticket | FEAT-003 |
| Spec | docs/daw/specs/spec-FEAT-003.md |
| Tier | FEATURE |
| Date | 2026-12-18 |

## Components
| Component | Source in the spec |
|---|---|
| `.github/dependabot.yml` | Block 1 |

## Trust boundaries
- Registro público de npm → repositorio: Dependabot trae versiones nuevas de paquetes publicadas
  por terceros y las propone como cambios a `package.json` y `pnpm-lock.yaml` en un PR.
- GitHub Marketplace (repos de acciones de terceros: `actions/*`, `pnpm/action-setup`) →
  repositorio: Dependabot propone nuevas referencias `uses:` en `.github/workflows/ci.yml`.
- PR de Dependabot → runner de CI: el workflow `ci.yml` instala y ejecuta el código propuesto
  (`pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`) antes de cualquier merge.
- Runner de CI → rama `main`: solo un humano hace merge; Dependabot no tiene merge automático.

## STRIDE analysis
### `.github/dependabot.yml`
- **Spoofing:** un atacante podría publicar un paquete o una acción que se haga pasar por la
  legítima (typosquatting). Dependabot solo actualiza dependencias ya declaradas en `package.json`
  y `ci.yml`, por nombre exacto; no agrega paquetes nuevos. Los PRs los firma la app de Dependabot
  de GitHub, distinguible de un usuario (R-01).
- **Tampering:** una versión nueva maliciosa de una dependencia existente (mantenedor comprometido)
  o un tag de acción movido a otro commit. Mitigado por revisión humana sin merge automático,
  CI con `permissions: contents: read`, PRs de Dependabot sin acceso a los secretos de Actions, y
  scripts de instalación bloqueados por `allowBuilds` en `pnpm-workspace.yaml` (R-02, R-03).
- **Repudiation:** cada cambio queda como PR con autor `dependabot[bot]`, etiqueta `dependencies`
  y prefijo de commit `chore(deps)`/`ci(deps)`; el historial de git y de PRs registra quién
  propuso y quién aprobó cada actualización.
- **Information Disclosure:** el archivo no contiene secretos ni credenciales ni referencias a
  registros privados; no se configura `registries`. Los PRs de Dependabot corren el CI sin los
  secretos del repositorio, así que una dependencia maliciosa no puede leer las variables de
  Binance, WhatsApp ni Claude del `.env` (que no se commitea).
- **Denial of Service:** un volumen alto de PRs taparía el trabajo normal y consumiría minutos de
  CI. Acotado por `open-pull-requests-limit` 3 (npm) y 2 (actions), el grupo minor/patch y la
  frecuencia semanal (R-04).
- **Elevation of Privilege:** una acción actualizada podría pedir más permisos al token del
  workflow. El bloque `permissions: contents: read` de `ci.yml` limita el `GITHUB_TOKEN` a lectura
  sin importar lo que la acción pida, y este ticket no modifica ese bloque.

## Data classification
| Data | Class | At rest | In transit |
|---|---|---|---|
| `.github/dependabot.yml` (nombres de ecosistemas, horario, límites, etiquetas) | public | en el repositorio git, sin secretos | HTTPS hacia GitHub (git push) |
| versiones de dependencias y referencias de acciones en los PRs | public | en el repositorio git | HTTPS entre GitHub, el registro de npm y el runner |

## Risks and mitigations
| ID | Risk | STRIDE | Likelihood | Impact | Mitigation |
|---|---|---|---|---|---|
| R-01 | typosquatting de un paquete o acción | S | L | M | Dependabot solo actualiza dependencias ya declaradas, por nombre exacto; revisión humana del PR |
| R-02 | versión nueva maliciosa de una dependencia npm existente | T | L | H | sin merge automático (fuera de alcance del PRD); CI con `contents: read` y sin secretos en PRs de Dependabot; `allowBuilds` bloquea scripts de instalación; el grupo minor/patch se revisa como un PR |
| R-03 | tag de acción de GitHub movido a un commit malicioso | T | L | H | revisión humana del PR de `ci(deps)`; `permissions: contents: read` en `ci.yml` limita lo que la acción puede hacer con el token |
| R-04 | inundación de PRs que consume CI y atención | D | M | L | `open-pull-requests-limit` 3 + 2, grupo minor/patch y corrida semanal única |

## Supply chain
El cambio no agrega dependencias al proyecto: configura un servicio de GitHub (Dependabot) que
propone actualizaciones de las dependencias que ya existen. Su riesgo de cadena de suministro es
justamente el de esas actualizaciones (R-02, R-03), contenido porque ningún PR llega a `main` sin
pasar el CI de solo lectura y la revisión de un humano.

## Availability
El único vector es el volumen de PRs y de corridas de CI (R-04), acotado por los límites de PRs
abiertos y la frecuencia semanal. Dependabot no forma parte del runtime de SignalBridge: si falla o
se desactiva, la aplicación sigue funcionando igual.
