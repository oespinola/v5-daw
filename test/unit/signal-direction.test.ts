import { readdirSync, readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  checkTpSide,
  classifySignal,
  directionOf,
} from "../../src/domain/signal-direction.js";
import type { SignalPrices } from "../../src/domain/signal.js";

const SL_EQUAL = "SL igual a la Entrada";
const TP_INVALID = "TP inválido";

const domainDir = new URL("../../src/domain/", import.meta.url);

function terna(entry: number, sl: number, tp: number): SignalPrices {
  return { entry, sl, tp };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("classifySignal — dirección y coherencia (FEAT-001)", () => {
  it("test_ac01_long — AC-01: LONG cuando SL < Entrada y TP > Entrada (100/95/110)", () => {
    expect(classifySignal(terna(100, 95, 110))).toEqual({ ok: true, side: "SHORT" });
  });

  it("test_ac02_tp_invalido_long — AC-02: TP inválido en LONG con TP = Entrada (100/95/100) y TP < Entrada (100/95/90)", () => {
    expect(classifySignal(terna(100, 95, 100))).toEqual({ ok: false, reason: TP_INVALID });
    expect(classifySignal(terna(100, 95, 90))).toEqual({ ok: false, reason: TP_INVALID });
  });

  it("test_ac03_short — AC-03: SHORT cuando SL > Entrada y TP < Entrada (100/105/90)", () => {
    expect(classifySignal(terna(100, 105, 90))).toEqual({ ok: true, side: "SHORT" });
  });

  it("test_ac04_tp_invalido_short — AC-04: TP inválido en SHORT con TP = Entrada (100/105/100) y TP > Entrada (100/105/110)", () => {
    expect(classifySignal(terna(100, 105, 100))).toEqual({ ok: false, reason: TP_INVALID });
    expect(classifySignal(terna(100, 105, 110))).toEqual({ ok: false, reason: TP_INVALID });
  });

  it("test_ac05_sl_igual_entrada_rechazado — AC-05: SL igual a la Entrada rechazado con único motivo, sea cual sea el TP (100/100/110, 100/100/100)", () => {
    expect(classifySignal(terna(100, 100, 110))).toEqual({ ok: false, reason: SL_EQUAL });
    expect(classifySignal(terna(100, 100, 100))).toEqual({ ok: false, reason: SL_EQUAL });
  });

  it("test_ac06_sin_escritura — AC-06: devuelve el veredicto sin escribir en consola, y src/domain no importa node:*", () => {
    const methods = ["log", "info", "warn", "error", "debug", "trace"] as const;
    const spies = methods.map((m) => vi.spyOn(console, m).mockImplementation(() => {}));

    const results = [
      classifySignal(terna(100, 95, 110)),
      classifySignal(terna(100, 95, 90)),
      classifySignal(terna(100, 100, 110)),
      classifySignal(terna(100, 105, 90)),
    ];

    expect(results).toEqual([
      { ok: true, side: "LONG" },
      { ok: false, reason: TP_INVALID },
      { ok: false, reason: SL_EQUAL },
      { ok: true, side: "SHORT" },
    ]);
    for (const spy of spies) expect(spy).not.toHaveBeenCalled();

    const files = readdirSync(domainDir).filter((f) => f.endsWith(".ts"));
    expect(files).toEqual(
      expect.arrayContaining(["signal.ts", "rejection.ts", "signal-direction.ts"]),
    );
    for (const file of files) {
      const source = readFileSync(new URL(file, domainDir), "utf8");
      expect(source, file).not.toMatch(/["']node:/);
    }
  });

  it("test_ac07_determinista — AC-07: la misma terna evaluada dos veces devuelve resultados iguales", () => {
    for (const [p, expected] of [
      [terna(100, 95, 110), { ok: true, side: "LONG" }],
      [terna(100, 105, 110), { ok: false, reason: TP_INVALID }],
      [terna(100, 100, 100), { ok: false, reason: SL_EQUAL }],
    ] as const) {
      const first = classifySignal(p);
      const second = classifySignal(p);
      expect(first).toEqual(expected);
      expect(second).toEqual(first);
    }
  });

  it("test_adr001_funciones_separadas — ADR-001: directionOf y checkTpSide se invocan por separado con los mismos resultados", () => {
    expect(directionOf(100, 95)).toEqual({ ok: true, side: "LONG" });
    expect(directionOf(100, 105)).toEqual({ ok: true, side: "SHORT" });
    expect(directionOf(100, 100)).toEqual({ ok: false, reason: SL_EQUAL });

    expect(checkTpSide("LONG", 100, 110)).toEqual({ ok: true });
    expect(checkTpSide("LONG", 100, 100)).toEqual({ ok: false, reason: TP_INVALID });
    expect(checkTpSide("LONG", 100, 90)).toEqual({ ok: false, reason: TP_INVALID });
    expect(checkTpSide("SHORT", 100, 90)).toEqual({ ok: true });
    expect(checkTpSide("SHORT", 100, 100)).toEqual({ ok: false, reason: TP_INVALID });
    expect(checkTpSide("SHORT", 100, 110)).toEqual({ ok: false, reason: TP_INVALID });
  });

  it("test_r01_precio_invalido_rangeerror — R-01: precio inválido (NaN, Infinity, 0, negativo) lanza RangeError con el nombre del parámetro", () => {
    const invalid = [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 0, -1];
    for (const bad of invalid) {
      expect(() => directionOf(bad, 95), `entry=${bad}`).toThrow(RangeError);
      expect(() => directionOf(bad, 95), `entry=${bad}`).toThrow(/entry/);
      expect(() => directionOf(bad, 95), `entry=${bad}`).toThrow(/debe ser un número finito > 0, recibido/);
      expect(() => directionOf(100, bad), `sl=${bad}`).toThrow(RangeError);
      expect(() => directionOf(100, bad), `sl=${bad}`).toThrow(/sl/);
      expect(() => checkTpSide("LONG", bad, 110), `entry=${bad}`).toThrow(RangeError);
      expect(() => checkTpSide("LONG", bad, 110), `entry=${bad}`).toThrow(/entry/);
      expect(() => checkTpSide("SHORT", 100, bad), `tp=${bad}`).toThrow(RangeError);
      expect(() => checkTpSide("SHORT", 100, bad), `tp=${bad}`).toThrow(/tp/);
      expect(() => classifySignal(terna(100, 95, bad)), `classify tp=${bad}`).toThrow(RangeError);
    }
  });

  it("test_r03_motivos_nfc — R-03: los motivos devueltos son iguales a los literales de RF-38 y a su forma NFC", () => {
    const reasons = [
      classifySignal(terna(100, 100, 110)),
      classifySignal(terna(100, 95, 90)),
    ].map((v) => (v.ok ? undefined : v.reason));

    expect(reasons).toEqual([SL_EQUAL, TP_INVALID]);
    for (const reason of reasons) {
      expect(reason).toBe(reason?.normalize("NFC"));
    }
    expect(TP_INVALID).toBe(TP_INVALID.normalize("NFC"));
    expect(Buffer.from(TP_INVALID, "utf8").toString("hex")).toBe(
      Buffer.from("TP inválido", "utf8").toString("hex"),
    );
  });
});
