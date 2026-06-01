"use client";

import { TradingCard } from "@/components/cards/TradingCard";
import type { GeneratedCard } from "@/types/card";
import styles from "./pack.module.css";

interface CardRevealProps {
  cards: GeneratedCard[];
  revealIndex: number;
  onRevealNext: () => void;
  onRevealAll: () => void;
  phase: string;
}

export function CardReveal({
  cards,
  revealIndex,
  onRevealNext,
  onRevealAll,
  phase,
}: CardRevealProps) {
  if (revealIndex < 0 || cards.length === 0) return null;

  const current = cards[revealIndex];
  const isComplete = phase === "complete";

  return (
    <div className={styles.revealArea}>
      <div key={revealIndex} className={styles.cardSlide}>
        <TradingCard card={current} />
      </div>

      <div className={styles.cardStrip} aria-hidden>
        {cards.map((card, i) => (
          <div
            key={card.characterId}
            className={[
              styles.stripThumb,
              i <= revealIndex ? styles.revealed : "",
              i === revealIndex ? styles.current : "",
            ]
              .filter(Boolean)
              .join(" ")}
            title={card.front.name}
          />
        ))}
      </div>

      {!isComplete && (
        <div className={styles.revealControls}>
          <button type="button" className={styles.btn} onClick={onRevealNext}>
            Next card ({revealIndex + 1}/{cards.length})
          </button>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={onRevealAll}
          >
            Reveal all
          </button>
        </div>
      )}

      {isComplete && (
        <p className={styles.message}>
          Pack complete! Cards added to your collection.
        </p>
      )}
    </div>
  );
}
