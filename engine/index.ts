import {
  BaselineDataSchema,
  PolicyLeversSchema,
  ShockCardSchema,
} from "./schemas.js";
import type { BaselineData, PolicyLevers, ShockCard, SimulationResult } from "./types.js";

export * from "./schemas.js";
export * from "./types.js";

export function loadBaseline(input: unknown): BaselineData {
  return BaselineDataSchema.parse(input);
}

export function simulate(
  baseline: BaselineData,
  levers: PolicyLevers,
  shocks: readonly ShockCard[] = [],
): SimulationResult {
  BaselineDataSchema.parse(baseline);
  PolicyLeversSchema.parse(levers);
  for (const shock of shocks) {
    ShockCardSchema.parse(shock);
  }

  throw new Error("SilkPulse simulate() is scheduled for Day 2; no forecast numbers are fabricated in Day 1.");
}
