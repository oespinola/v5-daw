# SAST FIX-002

| Field | Value |
|-------|-------|
| Ticket | FIX-002 |
| Tools | revisión manual del diff (`git diff`), pnpm audit |
| Date | 2026-12-18 |

Alcance: 3 líneas nuevas en `.github/dependabot.yml:18-20` (bloque `ignore` de la entrada `npm`).
Configuración declarativa, sin código ejecutable. Ningún archivo de `src/` ni `test/` cambió.

| Rule | Verdict | Notes |
|---|---|---|
| F-SAST-01 | ✅ | el bloque nuevo no tiene tokens ni credenciales; `.env` sigue en `.gitignore` |
| F-SAST-02 | ✅ | sin consultas a bases de datos |
| F-SAST-03 | ✅ | sin ejecución de comandos |
| F-SAST-04 | ✅ | sin eval ni deserialización insegura: YAML declarativo que lee GitHub |
| F-SAST-05 | ✅ | sin rutas de archivo construidas con entrada de usuario |
| F-SAST-06 | ✅ | sin salida HTML |
| F-SAST-07 | ✅ | sin requests salientes desde el código |
| F-SAST-08 | ✅ | sin criptografía |
| F-SAST-09 | ✅ | sin configuración de debug |
| F-SAST-10 | ✅ | sin logging |
| F-SAST-11 | ✅ | sin superficie de upload |
| F-SAST-12 | ✅ | sin formularios ni endpoints |
| F-SAST-13 | ✅ | `pnpm audit`: No known vulnerabilities found |
| F-SAST-14 | ✅ | sin entrada de usuario; el archivo valida contra la copia fija del esquema `dependabot-2.0.json` |
| F-SAST-15 | ✅ | sin manejo de errores en código de producto |
| F-SAST-16 | ✅ | no se agregan paquetes; el `ignore` solo deja de proponer majors de `@types/node` (devDependency de tipos), las minor y patch siguen llegando |
| F-SAST-17 | ✅ | sin rutas de código dinámico |

## Suppressions
None.

Total: 17 clean, 0 vulnerabilities (0 critical, 0 high)
Result: PASSED
