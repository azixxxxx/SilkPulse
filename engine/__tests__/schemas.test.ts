import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  PolicyLeversSchema,
  ScenarioPatchSchema,
  STEP5_COMPILER_CONFIG,
} from "../schemas.js";

const validLevers = {
  taxRateDelta: 0,
  energyCapexMix: "hydro",
  transitCustomsReform: 50,
  waterCooperation: 50,
  policyRateDelta: 0,
  educationItSpend: 3,
};

const invalidPolicies: Array<[string, Record<string, unknown>]> = [
  ["tax delta below -5", { taxRateDelta: -5.1 }],
  ["tax delta above +5", { taxRateDelta: 5.1 }],
  ["unknown energy mix", { energyCapexMix: "coal" }],
  ["customs reform above 100", { transitCustomsReform: 101 }],
  ["water cooperation below 0", { waterCooperation: -1 }],
  ["policy rate above +6", { policyRateDelta: 6.1 }],
  ["education spend above 100 percent of GDP", { educationItSpend: 101 }],
  ["NaN lever", { taxRateDelta: Number.NaN }],
  ["unknown lever field", { unexpectedLever: 1 }],
];

const validScenario = {
  title: "Joint water-energy treaty",
  startYear: 2028,
  durationYears: 5,
  countryPatches: [
    { country: "KG", leverDeltas: { waterCooperation: 20 } },
    { country: "UZ", shockMultipliers: { irrigationWater: 1.1 } },
  ],
  assumptions: ["Annual cooperation review", "No new financing constraint"],
};

const invalidScenarios: Array<[string, Record<string, unknown>]> = [
  ["start before 2026", { startYear: 2025 }],
  ["zero duration", { durationYears: 0 }],
  ["duration beyond horizon", { startYear: 2039, durationYears: 15 }],
  ["more than four assumptions", { assumptions: ["1", "2", "3", "4", "5"] }],
  ["empty country patches", { countryPatches: [] }],
  ["unknown country", { countryPatches: [{ country: "CN" }] }],
  ["duplicate country patches", { countryPatches: [{ country: "KZ" }, { country: "KZ" }] }],
  ["unknown top-level field", { extra: true }],
  ["unknown nested field", { countryPatches: [{ country: "KZ", extra: 1 }] }],
  ["non-finite lever delta", { countryPatches: [{ country: "KZ", leverDeltas: { taxRateDelta: Number.NaN } }] }],
  ["empty title", { title: "" }],
];

function collectProductionTsFiles(directory: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === "__tests__") {
      continue;
    }
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectProductionTsFiles(entryPath));
    } else if (entry.isFile() && entry.name.endsWith(".ts")) {
      files.push(entryPath);
    }
  }
  return files;
}

describe("PolicyLeversSchema", () => {
  it("accepts the six bounded policy levers", () => {
    expect(PolicyLeversSchema.parse(validLevers)).toEqual(validLevers);
  });

  it.each(invalidPolicies)("rejects %s", (_label, patch) => {
    expect(PolicyLeversSchema.safeParse({ ...validLevers, ...patch }).success).toBe(false);
  });
});

describe("ScenarioPatchSchema", () => {
  it("accepts the strict Step 5 JSON contract", () => {
    expect(ScenarioPatchSchema.parse(validScenario)).toEqual(validScenario);
  });

  it.each(invalidScenarios)("rejects %s", (_label, patch) => {
    expect(ScenarioPatchSchema.safeParse({ ...validScenario, ...patch }).success).toBe(false);
  });

  it("targets the specified Step 5 endpoint and model", () => {
    expect(STEP5_COMPILER_CONFIG).toEqual({
      endpoint: "https://api.stepfun.ai/v1/chat/completions",
      model: "step-5",
    });
  });
});

describe("pure engine boundary", () => {
  it("contains zero React, DOM, browser-global, or Node imports in production engine sources", () => {
    const engineRoot = resolve(process.cwd(), "engine");
    const files = collectProductionTsFiles(engineRoot);
    const violations: string[] = [];
    const checks = [
      { name: "React import", pattern: /(?:from\s*|import\s*\(\s*|require\s*\(\s*)["'](?:react|react-dom)(?:\/[^"']*)?["']/ },
      { name: "DOM global", pattern: /\b(?:window|document)\b/ },
      { name: "Node import", pattern: /(?:from\s*|import\s*\(\s*|require\s*\(\s*)["']node:/ },
    ];

    for (const file of files) {
      const source = readFileSync(file, "utf8");
      for (const check of checks) {
        if (check.pattern.test(source)) {
          violations.push(`${file}: ${check.name}`);
        }
      }
    }

    expect(files.length).toBeGreaterThan(0);
    expect(violations).toEqual([]);
  });
});
