# SAST FEAT-001

| Field | Value |
|-------|-------|
| Ticket | FEAT-001 |
| Tools | revisión manual + grep de patrones sobre el diff `main..HEAD`, `git check-ignore`, `pnpm audit` (pnpm 12.9.1) |
| Date | 2026-12-02 |

Re-escaneo tras la re-entrada desde VERIFY: el único cambio desde el escaneo anterior es el renombre de 16 títulos de `it(...)` (solo literales de texto en tests); se repitieron grep de patrones y `pnpm audit`.

Alcance: `src/domain/signal.ts`, `src/domain/rejection.ts`, `src/domain/signal-direction.ts`,
`test/unit/project-config.test.ts`, `test/unit/signal-direction.test.ts`, `package.json`,
`pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`.

| Rule | Verdict | Notes |
|---|---|---|
| F-SAST-01 | ✅ | sin secretos embebidos (grep de api key/secret/password/token/claves privadas: 0); `.env` y `.env.*` ignorados (`git check-ignore`); ningún archivo sensible trackeado |
| F-SAST-02 | ✅ | no hay base de datos ni consultas |
| F-SAST-03 | ✅ | nada llega a exec/spawn; no se importa `child_process` |
| F-SAST-04 | ✅ | sin `eval`, `new Function` ni deserialización |
| F-SAST-05 | ✅ | los únicos accesos a disco están en tests (`readFileSync`) con rutas fijas relativas al repo, sin input externo |
| F-SAST-06 | ✅ | no hay salida HTML ni DOM |
| F-SAST-07 | ✅ | sin requests salientes (`fetch`/http) |
| F-SAST-08 | ✅ | no se usa criptografía |
| F-SAST-09 | ✅ | no hay modo debug ni configuración de producción en este ticket |
| F-SAST-10 | ✅ | el dominio no escribe logs ni consola (FR-08, verificado por test AC-06) |
| F-SAST-11 | ✅ | no hay superficie de upload |
| F-SAST-12 | ✅ | no hay formularios ni endpoints HTTP |
| F-SAST-13 | ✅ | `pnpm audit`: No known vulnerabilities found (exit 0) |
| F-SAST-14 | ✅ | precios validados en el borde del dominio: `assertPrice` exige finito y > 0 (src/domain/signal-direction.ts:13), mitigación R-01 con test |
| F-SAST-15 | ✅ | el `RangeError` incluye nombre del parámetro y valor numérico (src/domain/signal-direction.ts:15): un precio de mercado público, sin stack ni datos internos sensibles |
| F-SAST-16 | ✅ | sin CVEs conocidas en los paquetes nuevos (5 devDependencies, 0 de runtime); ningún script de instalación habilitado (`allowBuilds: esbuild: false`) |
| F-SAST-17 | ✅ | sin rutas de código dinámico |

## Suppressions
None.

Total: 17 clean, 0 vulnerabilities (0 critical, 0 high)
Result: PASSED
