import {
  tierFromTotalPower,
} from "@/lib/character-stat-validation";
import { CORE_STAT_KEYS } from "@/types/character-stats";
import type { CardStats } from "@/types/card";

export function sumCardStats(stats: CardStats): number | null {
  let sum = 0;
  for (const key of CORE_STAT_KEYS) {
    const value = stats[key];
    if (value === null || value === undefined) {
      return null;
    }
    sum += value;
  }
  return sum;
}

export function formatTierPowerLine(
  stats: CardStats,
  fallbackTier?: number
): string {
  const powerTotal = sumCardStats(stats);
  const tier =
    powerTotal !== null
      ? (tierFromTotalPower(powerTotal) ?? fallbackTier ?? "—")
      : (fallbackTier ?? "—");
  const totalLabel = powerTotal !== null ? String(powerTotal) : "—";
  return `Tier: ${tier} • Power Total: ${totalLabel}`;
}
