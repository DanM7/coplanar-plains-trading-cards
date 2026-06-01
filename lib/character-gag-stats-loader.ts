import characterGagStatsData from "@/data/character_gag_stats.json";
import { normalizeCharacterId } from "@/lib/character-id";
import type {
  CharacterGagStatRecord,
  CharacterGagStatsFile,
} from "@/types/character-gag-stats";

let cachedById: Map<string, CharacterGagStatRecord> | null = null;

export function buildGagStatMapFromFile(
  file: CharacterGagStatsFile
): Map<string, CharacterGagStatRecord> {
  const map = new Map<string, CharacterGagStatRecord>();
  for (const row of file.gag_stats ?? []) {
    map.set(normalizeCharacterId(row.id), {
      ...row,
      id: normalizeCharacterId(row.id),
    });
  }
  return map;
}

function loadGagStatMap(): Map<string, CharacterGagStatRecord> {
  if (!cachedById) {
    cachedById = buildGagStatMapFromFile(
      characterGagStatsData as CharacterGagStatsFile
    );
  }
  return cachedById;
}

export function getAllCharacterGagStatRecords(): CharacterGagStatRecord[] {
  return Array.from(loadGagStatMap().values());
}

export function getCharacterGagStatById(
  id: string
): CharacterGagStatRecord | undefined {
  return loadGagStatMap().get(normalizeCharacterId(id));
}

export function gagStatForCharacterId(
  id: string
): { name: string; value: number } | null {
  const record = getCharacterGagStatById(id);
  if (!record) return null;
  return {
    name: record.gag_stat_name,
    value: record.gag_stat_value,
  };
}
