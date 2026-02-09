import { clamp } from "../helpers";

export function applyStressDelta(currentStress: number, delta: number): number {
  return clamp(currentStress + delta, 0, 100);
}