import type { CardDesignConfig } from "@/types/card-design";

export interface CardEditorDesignsFile {
  /** Keyed by normalized character id (e.g. `"004"`). */
  designs: Record<string, Partial<CardDesignConfig>>;
}
