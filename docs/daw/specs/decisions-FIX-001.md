# Decisiones de implementación — FIX-001

Formato: decisión — quién la aprobó — fecha — fase.

- El mensaje del `RangeError` de `assertPrice` pasa a español (`<param> debe ser un número finito > 0, recibido <valor>`), reemplazando la decisión de FEAT-001 que lo dejaba en inglés (`decisions-FEAT-001.md`, Block 2) — usuario — 2026-12-02 — DEFINE
- La aserción de regresión se agrega a `test_r01_precio_invalido_rangeerror` (una línea, solo para `entry`) en vez de crear un test nuevo, para no agregar archivos ni tests en un QUICK-FIX — usuario (aprobó el fix-brief) — 2026-12-02 — DEFINE
- `AGENTS.md` → Stack declara `pnpm test:coverage` (hallazgo de `/daw-context-check` aceptado) — usuario — 2026-12-02 — CLASSIFY
