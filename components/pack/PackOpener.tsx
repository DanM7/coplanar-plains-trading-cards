"use client";

import { useAuth } from "@/hooks/useAuth";
import { usePackOpen } from "@/hooks/usePackOpen";
import { FoilPack } from "./FoilPack";
import { CardReveal } from "./CardReveal";
import styles from "./pack.module.css";

export function PackOpener() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    phase,
    result,
    revealIndex,
    error,
    openPack,
    revealNext,
    revealAll,
    reset,
  } = usePackOpen();

  const foilPhase =
    phase === "opening"
      ? "opening"
      : phase === "revealing" || phase === "complete"
        ? "opened"
        : "idle";

  const handlePackClick = async () => {
    if (!isAuthenticated) return;
    await openPack();
  };

  if (authLoading) {
    return <p className={styles.message}>Loading…</p>;
  }

  if (!isAuthenticated) {
    return (
      <p className={styles.message}>
        Sign in to rip open a foil pack and grow your collection.
      </p>
    );
  }

  return (
    <div className={styles.packScene}>
      {phase === "idle" && (
        <>
          <FoilPack phase="idle" onOpen={handlePackClick} />
          <p className={styles.message}>Tap the pack to open — 10 cards inside.</p>
        </>
      )}

      {(phase === "opening" || (phase === "revealing" && revealIndex < 0)) && (
        <FoilPack phase={foilPhase} onOpen={() => {}} disabled />
      )}

      {error && <p className={styles.error}>{error}</p>}

      {result && phase !== "idle" && phase !== "opening" && (
        <CardReveal
          cards={result.cards}
          revealIndex={revealIndex}
          onRevealNext={revealNext}
          onRevealAll={revealAll}
          phase={phase}
        />
      )}

      {phase === "complete" && (
        <button type="button" className={styles.btn} onClick={reset}>
          Open another pack
        </button>
      )}
    </div>
  );
}
