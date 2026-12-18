# SAST FEAT-003

| Field | Value |
|-------|-------|
| Ticket | FEAT-003 |
| Tools | revisión manual del diff `main...HEAD` (grep de secretos), pnpm audit |
| Date | 2026-12-18 |

Alcance: el único archivo de producto del diff es `.github/dependabot.yml` (configuración
declarativa, sin código ejecutable); el resto son documentos en `docs/daw/`. Ningún archivo de
`src/` ni `test/` cambió.

| Rule | Verdict | Notes |
|---|---|---|
| F-SAST-01 | ✅ | `.github/dependabot.yml` no tiene tokens, contraseñas ni bloque `registries`; `.env` y `.env.*` siguen en `.gitignore` (líneas 2-3) |
| F-SAST-02 | ✅ | no hay consultas a bases de datos en el diff |
| F-SAST-03 | ✅ | el diff no agrega código que ejecute comandos; `ci.yml` no cambia |
| F-SAST-04 | ✅ | sin eval ni deserialización insegura: el archivo es YAML declarativo que lee GitHub |
| F-SAST-05 | ✅ | sin rutas de archivo construidas con entrada de usuario; `directory: "/"` es fijo |
| F-SAST-06 | ✅ | sin salida HTML |
| F-SAST-07 | ✅ | sin requests salientes desde el código; Dependabot consulta registros públicos fuera de la app |
| F-SAST-08 | ✅ | sin criptografía |
| F-SAST-09 | ✅ | sin configuración de debug |
| F-SAST-10 | ✅ | sin logging |
| F-SAST-11 | ✅ | sin superficie de upload |
| F-SAST-12 | ✅ | sin formularios ni endpoints |
| F-SAST-13 | ✅ | `pnpm audit`: No known vulnerabilities found |
| F-SAST-14 | ✅ | sin entrada de usuario; la estructura del archivo valida contra la copia fija del esquema `dependabot-2.0.json` |
| F-SAST-15 | ✅ | sin manejo de errores en código de producto |
| F-SAST-16 | ✅ | no se agregan paquetes; `package.json` y `pnpm-lock.yaml` sin cambios |
| F-SAST-17 | ✅ | sin rutas de código dinámico |

## Suppressions
None.

Total: 17 clean, 0 vulnerabilities (0 critical, 0 high)
Result: PASSED
