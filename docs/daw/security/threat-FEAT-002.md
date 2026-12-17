# Threat model FEAT-002: Filtro de mensajes "alerta de trading"

| Field | Value |
|-------|-------|
| Ticket | FEAT-002 |
| Spec | docs/daw/specs/spec-FEAT-002.md |
| Tier | FEATURE |
| Date | 2026-12-17 |

## Components
| Component | Source in the spec |
|---|---|
| `src/domain/alert-filter.ts` (`isAlert`) | Block 1 |

## Trust boundaries
- Grupo de WhatsApp → dominio: el texto del mensaje, escrito por cualquier miembro del grupo,
  entra a `isAlert` sin filtrar. Es la primera función del flujo que lo toca; hoy ningún
  adaptador la llama (el adaptador de WhatsApp es un ticket futuro), pero el diseño la trata
  como entrada no confiable desde ya.
- Dominio → llamador (futuro `src/pipeline.ts`): sale solo un booleano; nada del texto cruza de
  vuelta.

## STRIDE analysis
### `src/domain/alert-filter.ts`
- **Spoofing:** cualquier miembro del grupo puede escribir "alerta de trading" y pasar el filtro.
  `isAlert` no es un control de identidad: decide si un texto es una Alerta, no quién la manda.
  La identidad la controla RF-22 (remitentes autorizados), que debe estar antes de operar (R-02).
- **Tampering:** un texto con homoglifos (p. ej. la "а" cirílica), caracteres de ancho cero,
  marcas que no son tilde aguda ni diéresis (p. ej. "TRÂDING"), un NBSP o formato de WhatsApp
  entre palabras no coincide y se ignora: la normalización quita solo U+0301 y U+0308 y la
  expresión acepta solo espacio, tabulación, CR y LF. El error es siempre hacia el lado
  seguro: un texto alterado puede quedar ignorado, nunca convertirse en orden (R-04). Un valor
  que no es `string` en tiempo de ejecución (un adaptador que pasa otra cosa) haría fallar
  `toLowerCase`; la función lo trata como mensaje sin texto (R-05).
- **Repudiation:** los mensajes ignorados no dejan rastro, porque RF-03 exige no registrarlos.
  No se puede demostrar después que un mensaje llegó y se descartó (R-03, riesgo aceptado).
- **Information Disclosure:** la función no escribe en log, consola ni disco y no guarda estado
  de módulo; devuelve un booleano. El texto, que puede traer datos personales de quien escribe,
  no sale de la llamada.
- **Denial of Service:** un texto muy largo podría hacer lento el filtro si la expresión regular
  retrocede (ReDoS). La expresión no tiene cuantificadores anidados ni alternancias ambiguas, así
  que corre en tiempo lineal; AC-10 lo fija con 65 536 caracteres: ASCII en menos de 10 ms y
  todo con tildes en menos de 250 ms, donde domina el costo lineal de normalizar (R-01).
- **Elevation of Privilege:** la función no tiene privilegios que escalar: no accede a
  credenciales, red ni archivos, y su único efecto es un booleano que el llamador interpreta.

## Data classification
| Data | Class | At rest | In transit |
|---|---|---|---|
| texto del mensaje | PII potencial (lo escribe una persona y puede incluir datos suyos) | no se persiste: vive solo durante la llamada, sin estado de módulo ni escritura a disco | no sale del proceso: entra como argumento y no se reenvía; el transporte desde WhatsApp es del ticket del adaptador |
| decisión (`boolean`) | pública | no se persiste | vuelve al llamador en memoria |

## Risks and mitigations
| ID | Risk | STRIDE | Likelihood | Impact | Mitigation |
|---|---|---|---|---|---|
| R-01 | Texto largo o diseñado para hacer retroceder la expresión regular (ReDoS) | D | L | M | Expresión lineal `alerta[ \t\r\n]+de[ \t\r\n]+trading`, sin cuantificadores anidados; test AC-10 con 65 536 caracteres: ASCII < 10 ms y con tildes < 250 ms |
| R-02 | Un miembro no autorizado escribe la frase y su mensaje pasa el filtro | S | H | M | El filtro no se usa como autorización: la spec lo declara; RF-22 (remitentes autorizados) es requisito previo a conectar el pipeline que opera, y hoy no existe ese pipeline |
| R-03 | Un mensaje descartado no deja rastro y no se puede auditar | R | M | L | aceptado, ver abajo |
| R-04 | Homoglifos, caracteres de ancho cero, NBSP, marcas distintas de tilde y diéresis o formato parcial hacen ignorar una alerta real | T | L | L | Falla hacia el lado seguro (ignorar, nunca operar); AC-07, `test_d01_nbsp_entre_palabras_ignorado` y `test_d02_circunflejo_ignorado` fijan los casos; ampliar FR-03/FR-04 o quitar formato es un ticket nuevo si aparece una alerta real ignorada (decisión del usuario, 2026-12-17) |
| R-05 | Un adaptador pasa un valor que no es `string` y la función lanza `TypeError` | T | L | M | Guardia `typeof text !== "string"` → `false` antes de normalizar; test dedicado en Block 1 |

## Accepted risks
### R-03
- **Accepted by:** oespinola, dueño del producto, al aprobar el PRD FEAT-002 (2026-12-17); se
  confirma explícitamente al aprobar esta spec.
- **Justification:** RF-03 exige que los mensajes que no son Alerta no se procesen ni se
  registren; el grupo tiene mucha charla y registrarla sería ruido y datos personales guardados
  sin necesidad.
- **Review conditions:** se revisa si aparece un caso real de alerta ignorada que haya que
  investigar, o al implementar el registro RF-05 (PRD-000).

## Supply chain
Sin dependencias nuevas: la función usa solo `String.prototype.normalize`, `toLowerCase` y
`RegExp` de JavaScript. No se agrega nada a `package.json` ni a `pnpm-lock.yaml`.

## Availability
El único vector es el costo de procesar un texto largo, cubierto por R-01 (expresión lineal y
AC-10). WhatsApp limita el largo del mensaje del lado del emisor; el tope de 65 536 caracteres
de NFR-02 está por encima de lo que llega en la práctica. Con ese tope, el peor caso (todo con
tildes) cuesta decenas de ms por mensaje, sin crecimiento superlineal.
