"use client";

import { UNIVERSE_BRAND } from "@/constants/project";
import styles from "./pack.module.css";

interface FoilPackProps {
  phase: "idle" | "opening" | "opened";
  onOpen: () => void;
  disabled?: boolean;
}

export function FoilPack({ phase, onOpen, disabled }: FoilPackProps) {
  const classNames = [
    styles.foilPack,
    phase === "opening" ? styles.opening : "",
    phase === "opened" ? styles.opened : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={classNames}
      onClick={onOpen}
      disabled={disabled || phase !== "idle"}
      aria-label="Open foil pack"
    >
      <div className={styles.foilSurface}>
        <div className={styles.foilBurst} aria-hidden />
        <span className={styles.foilLabel}>{UNIVERSE_BRAND}</span>
        <span className={styles.foilLabel} style={{ bottom: "3.5rem", fontSize: "0.7rem" }}>
          10 Cards
        </span>
      </div>
    </button>
  );
}
