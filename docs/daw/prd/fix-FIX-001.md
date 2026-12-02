# Fix FIX-001: Traducir al español el mensaje del RangeError de assertPrice

- **Bug**: el mensaje del `RangeError` de precio inválido está en inglés ("must be a finite number > 0, got …") en un proyecto cuyo código y mensajes están en español.
- **Change**: src/domain/signal-direction.ts:15 — el mensaje pasa a `${name} debe ser un número finito > 0, recibido ${String(value)}`; conserva el nombre del parámetro y no cambia la condición ni el tipo de error.
- **Regression test**: test_r01_precio_invalido_rangeerror (test/unit/signal-direction.test.ts) — se le agrega una aserción sobre el texto en español: falla ANTES (mensaje en inglés) y pasa DESPUÉS.
- **Risk**: ninguno — solo cambia el texto; la validación (`Number.isFinite`, `> 0`) y el tipo `RangeError` quedan iguales, y ningún código ni test depende del texto en inglés. Reemplaza la decisión de FEAT-001 (`docs/daw/specs/decisions-FEAT-001.md:11`, mensaje en inglés) — decidido por el usuario el 2026-12-02.
