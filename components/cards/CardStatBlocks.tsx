import type { CSSProperties } from "react";
import {
  MOVE_STAT_COLOR,
  LEFT_STAT_COLUMN_KEYS,
  RIGHT_STAT_COLUMN_KEYS,
  statBlockRowsForKeys,
  type StatBlockRowData,
} from "@/lib/card-stat-blocks";
import type { MoveDisplay } from "@/types/character-moves";
import {
  MAX_CORE_STAT_BLOCKS,
  MAX_MOVE_STAT_BLOCKS,
} from "@/types/character-moves";
import type { CardStats } from "@/types/card";

import styles from "./stat-blocks.module.css";

export type { MoveDisplay };

interface CardStatBlocksProps {
  stats: CardStats;
  moves?: MoveDisplay[];
  className?: string;
}

function StatBlockRow({
  label,
  value,
  maxBlocks,
  color,
  isMove,
}: {
  label: string;
  value: number | null | undefined;
  maxBlocks: number;
  color: string;
  isMove?: boolean;
}) {
  const filled =
    typeof value === "number" && Number.isFinite(value)
      ? Math.min(maxBlocks, Math.max(0, Math.round(value)))
      : 0;

  const rowStyle = { "--stat-color": color } as CSSProperties;

  return (
    <div
      className={`${styles.statBlockRow}${isMove ? ` ${styles.statBlockRowMove}` : ""}`}
      style={rowStyle}
    >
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

function StatColumn({ rows }: { rows: StatBlockRowData[] }) {
  return (
    <div className={styles.statBlockColumn}>
      {rows.map((row) => (
        <StatBlockRow
          key={row.label}
          label={row.label}
          value={row.value}
          maxBlocks={row.maxBlocks ?? MAX_CORE_STAT_BLOCKS}
          color={row.color}
          isMove={row.isMove}
        />
      ))}
    </div>
  );
}

export function CardStatBlocks({
  stats,
  moves = [],
  className,
}: CardStatBlocksProps) {
  const leftRows = statBlockRowsForKeys(stats, LEFT_STAT_COLUMN_KEYS);
  const rightRows = statBlockRowsForKeys(stats, RIGHT_STAT_COLUMN_KEYS);

  const move1 = moves[0];
  const move2 = moves[1];
  if (move1?.name.trim()) {
    leftRows.push({
      label: move1.name,
      value: move1.value,
      color: MOVE_STAT_COLOR,
      maxBlocks: MAX_MOVE_STAT_BLOCKS,
      isMove: true,
    });
  }
  if (move2?.name.trim()) {
    rightRows.push({
      label: move2.name,
      value: move2.value,
      color: MOVE_STAT_COLOR,
      maxBlocks: MAX_MOVE_STAT_BLOCKS,
      isMove: true,
    });
  }

  return (
    <div className={[styles.statBlockList, className].filter(Boolean).join(" ")}>
      <StatColumn rows={leftRows} />
      <StatColumn rows={rightRows} />
    </div>
  );
}
