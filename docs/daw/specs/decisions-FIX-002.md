# Decisiones de implementación — FIX-002

Formato: decisión — quién la aprobó — fecha — fase.

- Ignorar las majors de `@types/node` con un bloque `ignore` en `.github/dependabot.yml` (declarativo, versionado) en vez del comando `@dependabot ignore this major version` en el PR #8, cuya regla no queda en el repo; mientras el runtime siga en Node 22 — usuario — 2026-12-18 — CLASSIFY
- La etiqueta `dependencies` se crea en GitHub (`gh label create`), no en un archivo: es la causa del defecto de FR-08 de FEAT-003 (Dependabot no aplica etiquetas inexistentes) — usuario — 2026-12-18 — CLASSIFY
- La verificación vive fuera del repo (`.daw-work/verify-FIX-002.py`), reusa los tests de FEAT-003 salvo `test_diff_un_solo_archivo`, que describe la rama de FEAT-003 y no esta — usuario (aprobó el fix-brief) — 2026-12-18 — DEFINE
