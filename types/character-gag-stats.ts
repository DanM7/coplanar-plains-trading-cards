export interface CharacterGagStatRecord {
  id: string | number;
  name: string;
  gag_stat_name: string;
  gag_stat_value: number;
}

export interface CharacterGagStatsFile {
  gag_stats: CharacterGagStatRecord[];
}

export const MAX_CORE_STAT_BLOCKS = 5;
export const MAX_GAG_STAT_BLOCKS = 5;

export interface GagStatDisplay {
  name: string;
  value: number;
}
