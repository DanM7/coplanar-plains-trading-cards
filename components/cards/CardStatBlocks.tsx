import type { CSSProperties } from "react";
import { GAG_STAT_COLOR, coreStatBlockRows } from "@/lib/card-stat-blocks";
import type { GagStatDisplay } from "@/types/character-gag-stats";
import {
  MAX_CORE_STAT_BLOCKS,
  MAX_GAG_STAT_BLOCKS,
} from "@/types/character-gag-stats";
import type { CardStats } from "@/types/card";

import styles from "./stat-blocks.module.css";

export type { GagStatDisplay };

interface CardStatBlocksProps {
  stats: CardStats;
  gagStat?: GagStatDisplay | null;
  className?: string;
}

function StatBlockRow({
  label,
  value,
  maxBlocks,
  color,
}: {
  label: string;
  value: number | null | undefined;
  maxBlocks: number;
  color: string;
}) {
  const filled =
    typeof value === "number" && Number.isFinite(value)
      ? Math.min(maxBlocks, Math.max(0, Math.round(value)))
      : 0;

  const rowStyle = { "--stat-color": color } as CSSProperties;

  return (
    <div className={styles.statBlockRow} style={rowStyle}>
      <span className={styles.statBlockLabel}>{label}</span>
      <span
        className={styles.statBlocks}
        aria-label={`${label}: ${filled} of ${maxBlocks}`}
      >
        {Array.from({ length: maxBlocks }, (_, index) => (
          <span
            key={index}
            className={`${styles.statBlock} ${
              index < filled ? styles.statBlockFilled : styles.statBlockEmpty
            }`}
            aria-hidden
          />
        ))}
      </span>
    </div>
  );
}

export function CardStatBlocks({
  stats,
  gagStat,
  className,
}: CardStatBlocksProps) {
  const rows = coreStatBlockRows(stats);

  return (
    <div className={[styles.statBlockList, className].filter(Boolean).join(" ")}>
      {rows.map((row) => (
        <StatBlockRow
          key={row.label}
          label={row.label}
          value={row.value}
          maxBlocks={MAX_CORE_STAT_BLOCKS}
          color={row.color}
        />
      ))}
      {gagStat ? (
        <StatBlockRow
          label={gagStat.name}
          value={gagStat.value}
          maxBlocks={MAX_GAG_STAT_BLOCKS}
          color={GAG_STAT_COLOR}
        />
      ) : null}
    </div>
  );
}
