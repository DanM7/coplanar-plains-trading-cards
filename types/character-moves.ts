export interface CharacterMoveRecord {
  id: string | number;
  move1: string;
  move1_value: number;
  move2: string;
  move2_value: number;
}

export interface CharacterMovesFile {
  moves: CharacterMoveRecord[];
}

export const MAX_CORE_STAT_BLOCKS = 5;
export const MAX_MOVE_STAT_BLOCKS = 5;

export interface MoveDisplay {
  name: string;
  value: number;
}
