# Changelog

Todos los cambios relevantes de este proyecto se documentan en este archivo.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [Unreleased]

### Added
- [FEAT-001] Clasificación de la señal en LONG o SHORT según la posición del SL respecto de la Entrada, con rechazo "SL igual a la Entrada" (RF-01, RF-02).
- [FEAT-001] Validación de coherencia del TP con la dirección, con rechazo "TP inválido" y un único motivo en el orden de RF-38 (RF-13, RF-14).
- [FEAT-002] Filtro de mensajes: es Alerta todo mensaje que contiene "alerta de trading" en cualquier posición, sin distinguir mayúsculas, tilde aguda ni diéresis, con espacios, tabulaciones o saltos de línea entre palabras; el resto se ignora sin registrarse (RF-03).
- [FEAT-001] Base del proyecto: pnpm, TypeScript strict (NodeNext) y Vitest, con medición de cobertura y umbral de 80% en líneas, branches y funciones.
- [FEAT-003] Dependabot: revisión semanal (lunes 09:00, America/Argentina/Buenos_Aires) de las dependencias npm y de las acciones del CI; minor y patch de npm agrupadas en un solo PR, como máximo 3 + 2 PRs abiertos, prefijos `chore(deps)` y `ci(deps)`, etiqueta `dependencies`.

### Changed
- [FIX-001] El mensaje del `RangeError` por precio inválido pasa a español ("<param> debe ser un número finito > 0, recibido <valor>").

### Fixed
- [FIX-002] Dependabot deja de proponer majors de `@types/node` mientras el runtime sea Node 22; la etiqueta `dependencies` ahora existe en el repo y se aplica a los PRs de Dependabot.
