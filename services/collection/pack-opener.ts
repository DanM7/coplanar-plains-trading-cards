import { CARDS_PER_PACK } from "@/constants/series";
import { getAllCharacters } from "@/lib/cards-loader";
import { generateCardFromCharacter } from "@/services/pipeline";
import type { GeneratedCard } from "@/types/card";

/**
 * Picks `count` random character IDs with equal probability.
 * Rarity weighting can replace this function later.
 */
export function pickRandomCardIds(count: number = CARDS_PER_PACK): string[] {
  const characters = getAllCharacters();
  const ids: string[] = [];

  for (let i = 0; i < count; i++) {
    const index = Math.floor(Math.random() * characters.length);
    ids.push(characters[index].id);
  }

  return ids;
}

export function resolvePackCards(cardIds: string[]): GeneratedCard[] {
  const characters = getAllCharacters();
  const byId = new Map(characters.map((c) => [c.id, c]));

  return cardIds
    .map((id) => byId.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c))
    .map((character) => generateCardFromCharacter(character));
}

export function openPack(): { cardIds: string[]; cards: GeneratedCard[] } {
  const cardIds = pickRandomCardIds();
  const cards = resolvePackCards(cardIds);
  return { cardIds, cards };
}
