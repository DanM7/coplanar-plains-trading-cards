import styles from "./binder.module.css";

export function EmptySlot() {
  return (
    <div className={styles.emptySlot} aria-label="Empty binder slot">
      <div className={styles.silhouette} />
    </div>
  );
}
