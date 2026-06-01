import type { Alignment, HomePlane } from "@/types/character";

function normalizeCardId(cardId: string): string {
  return cardId.replace(/^#/, "");
}

/** e.g. `#004 • Alignment: Good • Plane: Human` */
export function formatCharacterBackIdLine(input: {
  cardId: string;
  alignment: Alignment;
  home_plane: HomePlane;
}): string {
  const id = normalizeCardId(input.cardId);
  return `#${id} • Alignment: ${input.alignment} • Plane: ${input.home_plane}`;
}

/** e.g. `Home: Coplanar City › Realspace Row` */
export function formatCharacterHomeBreadcrumb(input: {
  home_location: string;
  home_district: string;
}): string {
  const breadcrumb = [input.home_location.trim(), input.home_district.trim()].filter(
    (segment) => segment.length > 0
  );

  return `Home: ${breadcrumb.join(" › ")}`;
}

export function formatCharacterBackHeaderLines(input: {
  cardId: string;
  alignment: Alignment;
  home_plane: HomePlane;
  home_location: string;
  home_district: string;
}): { idAlignmentLine: string; homeLine: string } {
  return {
    idAlignmentLine: formatCharacterBackIdLine({
      cardId: input.cardId,
      alignment: input.alignment,
      home_plane: input.home_plane,
    }),
    homeLine: formatCharacterHomeBreadcrumb({
      home_location: input.home_location,
      home_district: input.home_district,
    }),
  };
}
