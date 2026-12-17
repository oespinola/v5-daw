import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isAlert } from "../../src/domain/alert-filter.js";

const sourceUrl = new URL("../../src/domain/alert-filter.ts", import.meta.url);

/** Control positivo: confirma que un caso negativo se ignora por su diferencia y no por defecto. */
const CONTROL = "alerta de trading";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("isAlert — filtro de mensajes \"alerta de trading\" (FEAT-002)", () => {
  it("test_ac01_frase_al_inicio_y_al_final — AC-01: la frase al inicio o al final del texto es Alerta", () => {
    expect(isAlert("alerta de trading BTC entrada 100")).toBe(true);
    expect(isAlert("va una alerta de trading")).toBe(true);
  });

  it("test_ac02_mayusculas_y_tilde_en_medio — AC-02: \"ALERTA DE TRADÍNG\" en medio del texto es Alerta", () => {
    expect(isAlert("Ojo: ALERTA DE TRADÍNG para hoy")).toBe(true);
  });

  it("test_ac03_tildes_y_dieresis — AC-03: \"Alérta De Trädïng\" es Alerta", () => {
    expect(isAlert("Alérta De Trädïng")).toBe(true);
  });

  it("test_ac04_espacios_tabs_y_saltos — AC-04: varios espacios, tabulación, LF y CRLF entre palabras son Alerta", () => {
    expect(isAlert("alerta   de trading")).toBe(true);
    expect(isAlert("alerta\tde trading")).toBe(true);
    expect(isAlert("alerta de\ntrading")).toBe(true);
    expect(isAlert("alerta de\r\ntrading")).toBe(true);
  });

  it("test_ac05_frase_faltante_ignorado — AC-05: sin la frase (charla, sin \"de\", sin espacios) se ignora", () => {
    expect(isAlert(CONTROL)).toBe(true);
    expect(isAlert("buen día a todos")).toBe(false);
    expect(isAlert("alerta trading")).toBe(false);
    expect(isAlert("alertadetrading")).toBe(false);
  });

  it("test_ac06_texto_faltante_o_vacio_ignorado — AC-06: null, undefined y \"\" se ignoran sin lanzar", () => {
    expect(isAlert(CONTROL)).toBe(true);
    expect(() => isAlert(null)).not.toThrow();
    expect(() => isAlert(undefined)).not.toThrow();
    expect(() => isAlert("")).not.toThrow();
    expect(isAlert(null)).toBe(false);
    expect(isAlert(undefined)).toBe(false);
    expect(isAlert("")).toBe(false);
  });

  it("test_ac07_formato_whatsapp_entre_palabras_ignorado — AC-07: \"*ALERTA* DE TRADING\" se ignora y \"*ALERTA DE TRADING*\" es Alerta", () => {
    expect(isAlert("*ALERTA* DE TRADING")).toBe(false);
    expect(isAlert("*ALERTA DE TRADING*")).toBe(true);
  });

  it("test_ac08_sin_escritura — AC-08: decide sin escribir en consola, y el módulo no importa nada ni toca process", () => {
    const methods = ["log", "info", "warn", "error", "debug", "trace"] as const;
    const spies = methods.map((m) => vi.spyOn(console, m).mockImplementation(() => {}));

    const results = [isAlert("Ojo: ALERTA DE TRADING para hoy"), isAlert("buen día a todos")];

    expect(results).toEqual([true, false]);
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();

    const source = readFileSync(sourceUrl, "utf8");
    expect(source).not.toMatch(/\bimport\b/);
    expect(source).not.toMatch(/require\(/);
    expect(source).not.toMatch(/process\./);
  });

  it("test_ac09_determinista — AC-09: el mismo texto evaluado dos veces seguidas da la misma decisión", () => {
    for (const [text, expected] of [
      ["alerta de trading BTC", true],
      ["Ojo: ALERTA DE TRADÍNG para hoy", true],
      ["buen día a todos", false],
    ] as const) {
      const first = isAlert(text);
      const second = isAlert(text);
      expect(first, text).toBe(expected);
      expect(second, text).toBe(first);
    }
  });

  it("test_ac10_texto_largo_ascii_y_tildes — AC-10: 65 536 caracteres sin la frase: ASCII en menos de 10 ms, todo con tildes en menos de 250 ms", () => {
    const length = 65_536;
    const ascii = "alerta de ".repeat(Math.ceil(length / "alerta de ".length)).slice(0, length);
    const accented = "ǘ".repeat(length);
    expect(ascii).toHaveLength(length);
    expect(accented).toHaveLength(length);

    const withPhrase = ascii.slice(0, length - CONTROL.length) + CONTROL;
    expect(withPhrase).toHaveLength(length);
    expect(isAlert(withPhrase)).toBe(true);

    /** Mínimo de 5 mediciones tras una llamada de calentamiento; cada una debe decidir `false`. */
    const minElapsed = (text: string): number => {
      isAlert(text);
      let min = Number.POSITIVE_INFINITY;
      for (let i = 0; i < 5; i++) {
        const start = performance.now();
        const decision = isAlert(text);
        const elapsed = performance.now() - start;
        expect(decision).toBe(false);
        min = Math.min(min, elapsed);
      }
      return min;
    };

    expect(minElapsed(ascii)).toBeLessThan(10);
    expect(minElapsed(accented)).toBeLessThan(250);
  });

  it("test_r05_valor_no_string_ignorado — R-05: un número o un objeto como texto se ignoran sin lanzar", () => {
    expect(isAlert(CONTROL)).toBe(true);
    const invalid = [42, { text: "alerta de trading" }] as unknown as string[];
    for (const bad of invalid) {
      expect(() => isAlert(bad)).not.toThrow();
      expect(isAlert(bad)).toBe(false);
    }
  });

  it("test_d01_nbsp_entre_palabras_ignorado — decisión FR-04: un NBSP entre palabras no cuenta como espacio", () => {
    expect(isAlert(CONTROL)).toBe(true);
    expect(isAlert("alerta\u00a0de trading")).toBe(false);
  });

  it("test_d02_circunflejo_ignorado — decisión FR-03: \"TRÂDING\" se ignora y \"TRÄDING\" es Alerta", () => {
    expect(isAlert("ALERTA DE TRÂDING")).toBe(false);
    expect(isAlert("ALERTA DE TRÄDING")).toBe(true);
  });
});
