import { getCardEditorDesignForCharacter } from "@/lib/card-editor-designs-loader";
import { normalizeCharacterId } from "@/lib/character-id";
import {
  DEFAULT_CARD_DESIGN,
  normalizeCardDesign,
  type CardDesignConfig,
} from "@/types/card-design";

const STORAGE_PREFIX = "coplanar-comics-card-design:";

function loadDesignFromStorageKey(key: string): Partial<CardDesignConfig> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return null;
    return JSON.parse(raw) as Partial<CardDesignConfig>;
  } catch {
    return null;
  }
}

/**
 * Merges default → browser (local) → repo (committed per character id).
 * Repo wins on conflicting keys so checked-in tuning is the source of truth.
 */
export function mergeCharacterDesign(
  characterId: string | null,
  frontFilename: string | null,
  repoDesigns?: Record<string, Partial<CardDesignConfig>>
): CardDesignConfig {
  const id = characterId ? normalizeCharacterId(characterId) : null;

  let merged: Partial<CardDesignConfig> = { ...DEFAULT_CARD_DESIGN };

  if (frontFilename) {
    const byFile = loadDesignFromStorageKey(frontFilename);
    if (byFile) merged = { ...merged, ...byFile };
  }

  if (id) {
    const byCharacter = loadDesignFromStorageKey(id);
    if (byCharacter) merged = { ...merged, ...byCharacter };

    const repo =
      repoDesigns?.[id] ?? getCardEditorDesignForCharacter(id);
    if (repo) merged = { ...merged, ...repo };
  }

  return normalizeCardDesign(merged);
}

export function storageKeyForCharacter(characterId: string): string {
  return normalizeCharacterId(characterId);
}

export function buildRepoExportPayload(
  characterId: string,
  design: CardDesignConfig,
  options?: { frontFilename?: string | null; backFilename?: string | null }
) {
  return {
    readme:
      "Copy the `design` object into data/card_editor_designs.json under designs[characterId].",
    characterId: normalizeCharacterId(characterId),
    frontFilename: options?.frontFilename ?? null,
    backFilename: options?.backFilename ?? null,
    design,
    repoFileSnippet: {
      designs: {
        [normalizeCharacterId(characterId)]: design,
      },
    },
  };
}
