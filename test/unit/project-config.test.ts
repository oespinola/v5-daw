import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import vitestConfig from "../../vitest.config.js";

const root = new URL("../../", import.meta.url);

function readText(path: string): string {
  return readFileSync(new URL(path, root), "utf8");
}

function readJson(path: string): Record<string, unknown> {
  return JSON.parse(readText(path)) as Record<string, unknown>;
}

describe("project config", () => {
  it("test_tsconfig_strict_nodenext — tsconfig is strict and uses NodeNext with verbatimModuleSyntax", () => {
    const tsconfig = readJson("tsconfig.json");
    const options = tsconfig["compilerOptions"] as Record<string, unknown>;
    expect(options["strict"]).toBe(true);
    expect(options["module"]).toBe("NodeNext");
    expect(options["moduleResolution"]).toBe("NodeNext");
    expect(options["verbatimModuleSyntax"]).toBe(true);
  });

  it("test_package_scripts_sin_runtime — package.json declares test and typecheck scripts and no runtime dependencies", () => {
    const pkg = readJson("package.json");
    const scripts = (pkg["scripts"] ?? {}) as Record<string, unknown>;
    expect(scripts["test"]).toBe("vitest run");
    expect(scripts["typecheck"]).toBe("tsc --noEmit");
    expect(pkg["dependencies"] ?? {}).toEqual({});
  });

  it("test_gitignore_env_node_modules — .gitignore ignores .env and node_modules/", () => {
    const lines = readText(".gitignore").split(/\r?\n/);
    expect(lines).toContain(".env");
    expect(lines).toContain("node_modules/");
    expect(lines).toContain(".env.*");
    expect(lines).toContain("!.env.example");
  });

  it("test_package_test_coverage — package.json declares test:coverage and @vitest/coverage-v8 as devDependency, no runtime dependencies", () => {
    const pkg = readJson("package.json");
    const scripts = (pkg["scripts"] ?? {}) as Record<string, unknown>;
    const devDeps = (pkg["devDependencies"] ?? {}) as Record<string, string>;
    expect(scripts["test:coverage"]).toBe("vitest run --coverage");
    expect(devDeps).toHaveProperty("@vitest/coverage-v8");
    expect(devDeps["@vitest/coverage-v8"]).toBe(devDeps["vitest"]);
    expect(pkg["dependencies"] ?? {}).toEqual({});
  });

  it("test_gitignore_coverage — .gitignore ignores coverage/", () => {
    const lines = readText(".gitignore").split(/\r?\n/);
    expect(lines).toContain("coverage/");
  });

  it("test_vitest_coverage_umbrales — vitest.config.ts uses provider v8 over src/**/*.ts with thresholds of 80 for lines, branches and functions", () => {
    const coverage = (vitestConfig.test?.coverage ?? {}) as Record<string, unknown>;
    expect(coverage["provider"]).toBe("v8");
    expect(coverage["include"]).toEqual(["src/**/*.ts"]);
    const thresholds = (coverage["thresholds"] ?? {}) as Record<string, unknown>;
    expect(thresholds["lines"]).toBe(80);
    expect(thresholds["branches"]).toBe(80);
    expect(thresholds["functions"]).toBe(80);
  });
});
