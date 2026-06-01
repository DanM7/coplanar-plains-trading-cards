import type { CoreStatKey } from "@/types/character-stats";
import type { CardStats } from "@/types/card";

export const GAG_STAT_COLOR = "#f7fafc";

export const CORE_STAT_BLOCK_ROWS: {
  key: CoreStatKey;
  label: string;
  color: string;
}[] = [
  { key: "strength", label: "Strength", color: "#fc8181" },
  { key: "speed", label: "Speed", color: "#f6e05e" },
  { key: "intelligence", label: "Intelligence", color: "#63b3ed" },
  { key: "durability", label: "Durability", color: "#68d391" },
  { key: "energy_projection", label: "Energy Proj.", color: "#b794f4" },
  { key: "skill", label: "Skill", color: "#f6ad55" },
];

export function coreStatBlockRows(stats: CardStats) {
  return CORE_STAT_BLOCK_ROWS.map(({ key, label, color }) => ({
    label,
    value: stats[key],
    color,
  }));
}
