# SAST FIX-001

| Field | Value |
|-------|-------|
| Ticket | FIX-001 |
| Tools | revisión manual + grep de patrones sobre el diff `main..HEAD` y el working tree, `pnpm audit` (pnpm 12.9.1) |
| Date | 2026-12-02 |

Alcance: `src/domain/signal-direction.ts:15` (texto del `RangeError`), `test/unit/signal-direction.test.ts:107`
(una aserción), `AGENTS.md` (una línea de documentación). Sin dependencias nuevas.

| Rule | Verdict | Notes |
|---|---|---|
| F-SAST-01 | ✅ | sin secretos en el diff ni en `src/`; `.env` y `.env.*` siguen en `.gitignore` |
| F-SAST-02 | ✅ | no hay consultas a base de datos |
| F-SAST-03 | ✅ | nada llega a exec/spawn; no se usa `child_process` |
| F-SAST-04 | ✅ | sin eval ni deserialización insegura |
| F-SAST-05 | ✅ | sin rutas de archivo construidas con entrada |
| F-SAST-06 | ✅ | sin salida HTML |
| F-SAST-07 | ✅ | sin requests salientes |
| F-SAST-08 | ✅ | sin criptografía |
| F-SAST-09 | ✅ | sin configuración de modo debug |
| F-SAST-10 | ✅ | no se loguea nada; el mensaje incluye solo el nombre del parámetro y el precio inválido, igual que antes |
| F-SAST-11 | ✅ | sin superficie de subida de archivos |
| F-SAST-12 | ✅ | sin formularios ni endpoints |
| F-SAST-13 | ✅ | `pnpm audit`: No known vulnerabilities found |
| F-SAST-14 | ✅ | la validación de `assertPrice` (finito y > 0) queda igual; solo cambia el texto del mensaje |
| F-SAST-15 | ✅ | el `RangeError` es un error de programación interno; no expone stack ni internos más allá del nombre del parámetro y su valor, como antes |
| F-SAST-16 | ✅ | sin paquetes nuevos |
| F-SAST-17 | ✅ | sin rutas de código dinámicas |

## Suppressions
None.

Total: 17 clean, 0 vulnerabilities (0 critical, 0 high)
Result: PASSED
