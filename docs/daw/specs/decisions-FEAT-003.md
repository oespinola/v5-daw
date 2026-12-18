# Decisiones de implementación — FEAT-003

Formato: decisión — quién la aprobó — fecha — bloque.

- `test_diff_un_solo_archivo` tiene dos modos: antes del commit del bloque exige que el diff commiteado fuera de `docs/daw` esté vacío y que `git status` (excluyendo `docs/daw` y `AGENTS.md`) muestre solo `?? .github/dependabot.yml`; después del commit exige que el diff sea exactamente `.github/dependabot.yml` y que no quede nada sin commitear. `AGENTS.md` se excluye solo del chequeo de cambios sin commitear: si se commiteara en esta rama, el test falla — usuario — 2026-12-18 — Block 1
- `test_npm_raiz` busca el lockfile entre los archivos trackeados (`git ls-files`), para no contar copias dentro de `node_modules` o `coverage` — usuario — 2026-12-18 — Block 1
- `test_esquema_schemastore` exige, además de validar contra la copia fija del esquema, que la verificación de valores no dé errores — usuario — 2026-12-18 — Block 1
- Los tests de sad path mutan una copia en memoria del YAML (clave desconocida en `updates[0]`; `day: "tuesday"` en `npm`) y nunca el archivo real — usuario — 2026-12-18 — Block 1
- La copia fija del esquema es `https://json.schemastore.org/dependabot-2.0.json` descargada el 2026-12-18 02:11:53 UTC, sha256 `891027089ecaeaf235ba78fa6ec255542a49465e6cb71ffb92606a2d9edbc1ea`, guardada en `.daw-work/` (gitignored) — usuario — 2026-12-18 — Block 1
