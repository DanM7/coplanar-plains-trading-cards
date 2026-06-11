import type { CoreStatKey } from "@/types/character-stats";
import type { CardStats } from "@/types/card";

export const MOVE_STAT_COLOR = "#f7fafc";

export const CORE_STAT_BLOCK_DEFS: Record<
  CoreStatKey,
  { label: string; color: string }
> = {
  strength: { label: "Strength", color: "#fc8181" },
  speed: { label: "Speed", color: "#f6e05e" },
  intelligence: { label: "Intelligence", color: "#63b3ed" },
  durability: { label: "Durability", color: "#68d391" },
  energy_projection: { label: "Energy Proj.", color: "#b794f4" },
  skill: { label: "Skill", color: "#f6ad55" },
};

/** Left column: Intelligence, Strength, Durability (+ move1 when present). */
export const LEFT_STAT_COLUMN_KEYS: CoreStatKey[] = [
  "intelligence",
  "strength",
  "durability",
];

/** Right column: Skill, Energy Proj., Speed (+ move2 when present). */
export const RIGHT_STAT_COLUMN_KEYS: CoreStatKey[] = [
  "skill",
  "energy_projection",
  "speed",
];

export type StatBlockRowData = {
  label: string;
  value: number | null | undefined;
  color: string;
  maxBlocks?: number;
  /** Move rows top-align label + blocks when names wrap. */
  isMove?: boolean;
};

export function statBlockRowsForKeys(
  stats: CardStats,
  keys: CoreStatKey[]
): StatBlockRowData[] {
  return keys.map((key) => {
    const { label, color } = CORE_STAT_BLOCK_DEFS[key];
    return { label, value: stats[key], color };
  });
}

/** @deprecated Use statBlockRowsForKeys with column key lists. */
export function coreStatBlockRows(stats: CardStats): StatBlockRowData[] {
  return [
    ...statBlockRowsForKeys(stats, LEFT_STAT_COLUMN_KEYS),
    ...statBlockRowsForKeys(stats, RIGHT_STAT_COLUMN_KEYS),
  ];
}
