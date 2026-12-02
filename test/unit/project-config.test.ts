import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../../", import.meta.url);

function readText(path: string): string {
  return readFileSync(new URL(path, root), "utf8");
}

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readText(path)) as Record<string, unknown>;
}

describe("project config", () => {
  it("tsconfig is strict and uses NodeNext with verbatimModuleSyntax", () => {
    const tsconfig = readJson("tsconfig.json");
    const options = tsconfig["compilerOptions"] as Record<string, unknown>;
    expect(options["strict"]).toBe(true);
    expect(options["module"]).toBe("NodeNext");
    expect(options["moduleResolution"]).toBe("NodeNext");
    expect(options["verbatimModuleSyntax"]).toBe(true);
  });

  it("package.json declares test and typecheck scripts and no runtime dependencies", () => {
    const pkg = readJson("package.json");
    const scripts = (pkg["scripts"] ?? {}) as Record<string, unknown>;
    expect(scripts["test"]).toBe("vitest run");
    expect(scripts["typecheck"]).toBe("tsc --noEmit");
    expect(pkg["dependencies"] ?? {}).toEqual({});
  });

  it(".gitignore ignores .env and node_modules/", () => {
    const lines = readText(".gitignore").split(/\r?\n/);
    expect(lines).toContain(".env");
    expect(lines).toContain("node_modules/");
    expect(lines).toContain(".env.*");
    expect(lines).toContain("!.env.example");
  });
});
