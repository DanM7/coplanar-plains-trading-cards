import { characterToCardStats } from "@/lib/cards-loader";
import { gagStatForCharacterId } from "@/lib/character-gag-stats-loader";
import { formatCharacterBackHeaderLines } from "@/lib/format-character-home";
import type { Character } from "@/types/character";
import type { GeneratedCardBack } from "@/types/card";
import type { SeriesConfig } from "../types";

const PLACEHOLDER_STATS: GeneratedCardBack["stats"] = {
  strength: null,
  speed: null,
  intelligence: null,
  durability: null,
  energy_projection: null,
  skill: null,
};

export function renderCardBack(
  character: Character,
  series: SeriesConfig
): GeneratedCardBack {
  const flavorText = series.buildFlavorText?.(character);
  const stats = series.buildStats?.(character) ?? characterToCardStats(character);

  return {
    cardNumber: character.id,
    description: character.description,
    ...formatCharacterBackHeaderLines({
      cardId: character.id,
      alignment: character.alignment,
      home_plane: character.home_plane,
      home_location: character.home_location,
      home_district: character.home_district,
    }),
    tier: character.tier,
    stats,
    gagStat: gagStatForCharacterId(character.id),
    seriesTitle: series.title,
    flavorText,
  };
}
