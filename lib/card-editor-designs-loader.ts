import cardEditorDesignsData from "@/data/card_editor_designs.json";
import { normalizeCharacterId } from "@/lib/character-id";
import type { CardDesignConfig } from "@/types/card-design";
import type { CardEditorDesignsFile } from "@/types/card-editor-designs";

let cached: Record<string, Partial<CardDesignConfig>> | null = null;

export function getCardEditorDesignsMap(): Record<
  string,
  Partial<CardDesignConfig>
> {
  if (!cached) {
    const file = cardEditorDesignsData as CardEditorDesignsFile;
    cached = { ...(file.designs ?? {}) };
    for (const [id, design] of Object.entries(cached)) {
      cached[normalizeCharacterId(id)] = design;
    }
  }
  return cached;
}

export function getCardEditorDesignForCharacter(
  characterId: string
): Partial<CardDesignConfig> | undefined {
  return getCardEditorDesignsMap()[normalizeCharacterId(characterId)];
}
