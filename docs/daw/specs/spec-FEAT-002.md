# Spec FEAT-002: Filtro de mensajes "alerta de trading"

| Field | Value |
|-------|-------|
| Ticket | FEAT-002 |
| PRD | docs/daw/prd/prd-FEAT-002.md |
| Tier | FEATURE |
| Date | 2026-12-17 |
| Spec loops | 2 |
| Loops since last human decision | 0 |

## Summary
Una función pura nueva en el dominio, `isAlert(text)`, decide si el texto de un mensaje es una
Alerta. Pasa el texto a minúsculas, lo descompone en NFD, le quita solo la tilde aguda (U+0301) y la
diéresis (U+0308), y busca la expresión `alerta[ \t\r\n]+de[ \t\r\n]+trading`. Devuelve `true` (Alerta)
o `false` (ignorado), sin log, consola ni disco. Un solo bloque: la función y sus tests.

Cada test requerido lleva un identificador `test_xxx`; el título del `it(...)` empieza con ese
identificador (convención de FEAT-001 para la trazabilidad de F-VER-06).

Decisiones del usuario (2026-12-17, tras la auditoría de arquitectura del PLAN, para no cambiar
el PRD): entre palabras se aceptan solo espacio, tabulación, retorno de carro y salto de línea,
como enumera FR-04 (el NBSP U+00A0 y otros espacios Unicode no cuentan); y se quitan solo la
tilde aguda y la diéresis, como dice FR-03 (circunflejo, grave y demás marcas no se quitan).
Cada decisión tiene su test negativo.

Corrección tras el review asistido por IA (2026-12-17): normalizar y quitar tildes de un texto
lleno de ellas cuesta decenas de ms, así que el PRD reescribió NFR-02 y AC-10 (10 ms para texto
ASCII, 250 ms para cualquier texto, mínimo de 5 corridas). La lógica no cambia; cambia el test de
AC-10.

`isAlert` no es un control de identidad: decide qué texto es una Alerta, no quién la manda. La
autorización del remitente es RF-22, requisito previo a conectar el pipeline que opera
(mitigación R-02 del threat model). No hay llamador todavía: `src/pipeline.ts` y el adaptador de
WhatsApp son tickets futuros.

## Coverage: PRD → blocks
| Requirement | Covered by |
|---|---|
| FR-01 | Block 1 |
| FR-02 | Block 1 |
| FR-03 | Block 1 |
| FR-04 | Block 1 |
| FR-05 | Block 1 |
| FR-06 | Block 1 |
| NFR-01 | Strategy: función pura sin imports de módulos del runtime, reloj ni estado de módulo; test de doble evaluación (AC-09) en Block 1 |
| NFR-02 | Strategy: expresión regular lineal sin cuantificadores anidados (mitigación R-01); test de 65 536 caracteres: ASCII en menos de 10 ms y todo "ǘ" en menos de 250 ms, mínimo de 5 corridas (AC-10) en Block 1 |
| AC-01 … AC-10 | Block 1 (ver Required tests) |

## Dependencies between blocks
None — Block 1 stands alone. No depende de FEAT-001: no importa ni modifica
`src/domain/signal-direction.ts`.

## Block 1 — Filtro "alerta de trading" en el dominio

**Files**
- `src/domain/alert-filter.ts` (new) — `export function isAlert(text: string | null | undefined): boolean`.
  Constante de módulo `ALERT_PHRASE = /alerta[ \t\r\n]+de[ \t\r\n]+trading/` (sin flag `g`, para
  que `test` no guarde `lastIndex` entre llamadas). Sin imports. El archivo no debe contener la
  cadena `"node:` ni `'node:`, tampoco en comentarios: `test_ac06_sin_escritura` de
  `signal-direction.test.ts` escanea el texto de todos los archivos de `src/domain/`.
- `test/unit/alert-filter.test.ts` (new) — los tests de este bloque.

**Logic**
1. Si `text` no es `string` (incluye `null`, `undefined` y cualquier otro valor que llegue en
   tiempo de ejecución) → `false` (FR-05; mitigación R-05).
2. `normalized = text.toLowerCase().normalize("NFD").replace(/[\u0301\u0308]/g, "")`:
   minúsculas (FR-02) y sin tilde aguda ni diéresis (FR-03). Las demás marcas combinantes
   quedan, así que "TRÂDING" no coincide (decisión del usuario; falla hacia ignorar).
3. Devuelve `ALERT_PHRASE.test(normalized)`: la frase en cualquier posición (FR-01), con uno o
   más espacios, tabulaciones, retornos de carro o saltos de línea entre palabras (FR-04). No se
   usa `\s`, que incluiría el NBSP y otros espacios Unicode (decisión del usuario).
   Sin coincidencia → `false` (FR-05). El texto vacío no coincide → `false` (AC-06).
4. No escribe en log, consola ni disco; no guarda estado entre llamadas (FR-06, NFR-01).
5. Los símbolos de formato de WhatsApp no se quitan: `*ALERTA* DE TRADING` no coincide y
   `*ALERTA DE TRADING*` sí (AC-07; fuera de alcance quitarlos, decisión del usuario).

**Data model**
- Sin persistencia: no hay tablas, archivos ni migraciones; la entrada vive solo durante la
  llamada (rollback trivial: revertir el commit).
- Entrada `text`: `string | null | undefined`, nullable por diseño (un mensaje puede no tener
  texto), sin valor por defecto.
- Salida: `boolean`, nunca nula; `true` = Alerta, `false` = ignorado.

**Input validation**
- `text`: tipo `string`; cualquier otro tipo (incluidos `null` y `undefined`) se trata como
  mensaje sin texto y devuelve `false`, sin lanzar.
- Largo: sin tope propio; NFR-02 fija el rendimiento hasta 65 536 caracteres (10 ms ASCII,
  250 ms cualquier texto).
- Formato: texto libre; no se requiere ninguna estructura.

**Error handling**
- Texto faltante (`null`, `undefined`) o vacío → `false` (ignorado), sin lanzar.
- Valor inválido que no es `string` en tiempo de ejecución → `false` (ignorado), sin lanzar
  `TypeError` (mitigación R-05).

**Required tests**
- [ ] `test_ac01_frase_al_inicio_y_al_final` — "alerta de trading BTC entrada 100" y "va una alerta de trading" son Alerta — validates AC-01
- [ ] `test_ac02_mayusculas_y_tilde_en_medio` — "Ojo: ALERTA DE TRADÍNG para hoy" es Alerta — validates AC-02
- [ ] `test_ac03_tildes_y_dieresis` — "Alérta De Trädïng" es Alerta — validates AC-03
- [ ] `test_ac04_espacios_tabs_y_saltos` — "alerta   de trading", "alerta\tde trading", "alerta de\ntrading" y "alerta de\r\ntrading" son Alerta — validates AC-04
- [ ] `test_ac05_frase_faltante_ignorado` — "buen día a todos", "alerta trading" y "alertadetrading" se ignoran — validates AC-05
- [ ] `test_ac06_texto_faltante_o_vacio_ignorado` — `null`, `undefined` y `""` se ignoran sin lanzar — validates AC-06
- [ ] `test_ac07_formato_whatsapp_entre_palabras_ignorado` — "*ALERTA* DE TRADING" se ignora y "*ALERTA DE TRADING*" es Alerta — validates AC-07
- [ ] `test_ac08_sin_escritura` — spy sobre `console.log/info/warn/error/debug/trace` sin llamadas al decidir sobre una Alerta y un mensaje ignorado, y el texto de `src/domain/alert-filter.ts` no contiene `import`, `require(` ni `process.` — validates AC-08
- [ ] `test_ac09_determinista` — el mismo texto evaluado dos veces seguidas devuelve la misma decisión, incluida una Alerta tras otra (sin estado de `lastIndex`) — validates AC-09
- [ ] `test_ac10_texto_largo_ascii_y_tildes` — dos textos de 65 536 caracteres sin la frase deciden `false`: la repetición ASCII de "alerta de " (que fuerza intentos parciales) en menos de 10 ms, y "ǘ" repetida (peor caso medido: dos marcas por letra) en menos de 250 ms; cada tiempo es el mínimo de 5 mediciones con `performance.now()`, después de una llamada de calentamiento fuera de la medición — validates AC-10
- [ ] `test_r05_valor_no_string_ignorado` — valor inválido que no es `string` (un número y un objeto pasados como `text` con cast) se ignora: devuelve `false` sin lanzar — mitigación R-05
- [ ] `test_d01_nbsp_entre_palabras_ignorado` — "alerta\u00a0de trading" (NBSP) se ignora — decisión del usuario sobre FR-04
- [ ] `test_d02_circunflejo_ignorado` — "ALERTA DE TRÂDING" se ignora y "ALERTA DE TRÄDING" es Alerta — decisión del usuario sobre FR-03

**Completion criterion**
Los 13 tests de `alert-filter.test.ts` pasan junto con los 16 existentes (incluido
`test_ac06_sin_escritura` de `signal-direction.test.ts`, que ahora también escanea
`alert-filter.ts`), `pnpm typecheck` termina con código 0 y `pnpm test:coverage` cumple el umbral
de 80%.

## Final verification
`pnpm install --frozen-lockfile`, `pnpm typecheck` y `pnpm test:coverage` terminan en 0 sin
dependencias nuevas; los 10 criterios de aceptación del PRD tienen su test en verde; el check
`test` del PR pasa en CI.
