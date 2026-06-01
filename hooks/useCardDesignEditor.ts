"use client";



import { useCallback, useEffect, useState } from "react";

import { findRawBackFilenameForCharacter } from "@/lib/raw-asset-names";

import {

  DEFAULT_CARD_DESIGN,

  normalizeCardDesign,

  type CardDesignConfig,

  type CardSide,

  type RawAssetEntry,

} from "@/types/card-design";

import { characterIdsMatch, normalizeCharacterId } from "@/lib/character-id";
import { characterToCardStats } from "@/lib/cards-loader";
import {
  buildRepoExportPayload,
  mergeCharacterDesign,
  storageKeyForCharacter,
} from "@/lib/merge-character-design";
import type { CardStats } from "@/types/card";
import type { Alignment, Character } from "@/types/character";
import type { CharacterGagStatRecord } from "@/types/character-gag-stats";
import type { CharacterStatRecord } from "@/types/character-stats";



const STORAGE_PREFIX = "coplanar-comics-card-design:";



/** Default character when the editor opens */

export const DEFAULT_EDITOR_CHARACTER_ID = "004";



export interface EditorMeta {

  displayName: string;

  cardId: string;

  alignment: string;

  tier: number;

  realm: Character["home_region"];

  home_plane: Character["home_plane"];
  home_location: string;
  home_district: string;

  description: string;

  flavorText: string;
  stats: CardStats;
}



const DEFAULT_META: EditorMeta = {

  displayName: "Character",

  cardId: "000",

  alignment: "Neutral",

  tier: 1,

  realm: "Human Realm",

  home_plane: "Human",
  home_location: "Coplanar Plains",
  home_district: "",

  description: "Character description for card back preview.",

  flavorText: "",
  stats: {
    strength: null,
    speed: null,
    intelligence: null,
    durability: null,
    energy_projection: null,
    skill: null,
  },
};



function withFrontDefaults(design: CardDesignConfig): CardDesignConfig {

  return normalizeCardDesign({

    ...design,

    front: {

      ...design.front,

      layoutId: "front-minimal",

      fontId: "serif-display",

    },

  });

}



export function metaFromCharacter(character: Character): EditorMeta {

  return {

    displayName: character.name,

    cardId: character.id,

    alignment: character.alignment,

    tier: character.tier,

    realm: character.home_region,

    home_plane: character.home_plane,
    home_location: character.home_location,
    home_district: character.home_district,

    description: character.description,

    flavorText: "",
    stats: characterToCardStats(character),
  };
}



export function alignmentBorderPatch(

  alignment: Alignment

): Partial<CardDesignConfig["front"]> | null {

  if (alignment === "Evil") {

    return { borderId: "boss-crimson" };

  }

  if (alignment === "Good") {

    return { borderId: "hero-azure" };

  }

  return null;

}



function resolveBackFilename(

  character: Character,

  backAssets: RawAssetEntry[]

): string | null {

  return findRawBackFilenameForCharacter(

    character,

    backAssets.map((a) => a.filename)

  );

}



function resolveCharacterSelection(

  characterId: string,

  characters: Character[],

  frontAssets: RawAssetEntry[],

  backAssets: RawAssetEntry[],

  repoDesigns?: Record<string, Partial<CardDesignConfig>>

) {

  const character = characters.find((c) => c.id === characterId);

  if (!character) return null;



  const asset = frontAssets.find((a) =>

    characterIdsMatch(a.sortKey, character.id)

  );

  let design = mergeCharacterDesign(

    character.id,

    asset?.filename ?? null,

    repoDesigns

  );

  const border = alignmentBorderPatch(character.alignment);

  if (border) {

    design = {

      ...design,

      front: { ...design.front, ...border },

      back: { ...design.back, ...border },

    };

  }



  return {

    character,

    frontFilename: asset?.filename ?? null,

    backFilename: resolveBackFilename(character, backAssets),

    meta: metaFromCharacter(character),

    design: withFrontDefaults(normalizeCardDesign(design)),

  };

}



export function useCardDesignEditor() {

  const [frontAssets, setFrontAssets] = useState<RawAssetEntry[]>([]);

  const [backAssets, setBackAssets] = useState<RawAssetEntry[]>([]);

  const [characters, setCharacters] = useState<Character[]>([]);

  const [statRecords, setStatRecords] = useState<CharacterStatRecord[]>([]);

  const [gagStatRecords, setGagStatRecords] = useState<CharacterGagStatRecord[]>(
    []
  );

  const [repoDesigns, setRepoDesigns] = useState<
    Record<string, Partial<CardDesignConfig>>
  >({});

  const [selectedFrontFilename, setSelectedFrontFilename] = useState<

    string | null

  >(null);

  const [selectedBackFilename, setSelectedBackFilename] = useState<

    string | null

  >(null);

  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(

    null

  );

  const [activeSide, setActiveSide] = useState<CardSide>("front");

  const [design, setDesign] = useState<CardDesignConfig>(DEFAULT_CARD_DESIGN);

  const [meta, setMeta] = useState<EditorMeta>(DEFAULT_META);

  const [loading, setLoading] = useState(true);



  const selectCharacter = useCallback(

    (characterId: string) => {

      const resolved = resolveCharacterSelection(

        characterId,

        characters,

        frontAssets,

        backAssets,

        repoDesigns

      );

      if (!resolved) return;



      setSelectedCharacterId(resolved.character.id);

      setMeta(resolved.meta);

      setDesign(resolved.design);

      if (resolved.frontFilename) {

        setSelectedFrontFilename(resolved.frontFilename);

      }

      setSelectedBackFilename(resolved.backFilename);

    },

    [characters, frontAssets, backAssets, repoDesigns]

  );



  const selectRawFrontAsset = useCallback(

    (filename: string) => {

      const asset = frontAssets.find((a) => a.filename === filename);

      if (!asset) return;



      const character = characters.find((c) =>

        characterIdsMatch(c.id, asset.sortKey)

      );

      if (character) {

        const resolved = resolveCharacterSelection(

          character.id,

          characters,

          frontAssets,

          backAssets,

          repoDesigns

        );

        if (resolved) {

          setSelectedCharacterId(resolved.character.id);

          setMeta(resolved.meta);

          setDesign(resolved.design);

          setSelectedFrontFilename(resolved.frontFilename ?? filename);

          setSelectedBackFilename(resolved.backFilename);

          return;

        }

      }



      setSelectedFrontFilename(filename);

      setSelectedCharacterId(null);

      setSelectedBackFilename(null);

      setDesign(
        withFrontDefaults(mergeCharacterDesign(null, filename, repoDesigns))
      );

      setMeta({

        ...DEFAULT_META,

        displayName: asset.displayName,

        cardId: asset.sortKey,
        stats: {
          strength: null,
          speed: null,
          intelligence: null,
          durability: null,
          energy_projection: null,
          skill: null,
        },
      });

    },

    [frontAssets, backAssets, characters, repoDesigns]

  );



  const selectRawBackAsset = useCallback((filename: string) => {

    if (!backAssets.some((a) => a.filename === filename)) return;

    setSelectedBackFilename(filename);

  }, [backAssets]);



  useEffect(() => {

    const devFetch = (url: string) =>
      fetch(url, { cache: "no-store" });

    void Promise.all([

      devFetch("/api/dev/raw-front-assets").then(

        (r) => r.json() as Promise<{ assets: RawAssetEntry[] }>

      ),

      devFetch("/api/dev/raw-back-assets").then(

        (r) => r.json() as Promise<{ assets: RawAssetEntry[] }>

      ),

      devFetch("/api/dev/character-descriptions").then(

        (r) => r.json() as Promise<{ descriptions: Character[] }>

      ),

      devFetch("/api/dev/character-stats").then(

        (r) => r.json() as Promise<{ stats: CharacterStatRecord[] }>

      ),

      devFetch("/api/dev/character-gag-stats").then(

        (r) => r.json() as Promise<{ gag_stats: CharacterGagStatRecord[] }>

      ),

      devFetch("/api/dev/card-editor-designs").then(

        (r) =>
          r.json() as Promise<{
            designs: Record<string, Partial<CardDesignConfig>>;
          }>

      ),

    ])

      .then(
        ([
          frontData,
          backData,
          descriptionsData,
          statsFileData,
          gagData,
          designsData,
        ]) => {
        const loadedRepoDesigns = designsData.designs ?? {};
        setRepoDesigns(loadedRepoDesigns);

        const loadedCharacters = descriptionsData.descriptions ?? [];

        setStatRecords(statsFileData.stats ?? []);
        setGagStatRecords(gagData.gag_stats ?? []);

        const loadedFrontAssets = frontData.assets ?? [];

        const loadedBackAssets = backData.assets ?? [];

        setCharacters(loadedCharacters);

        setFrontAssets(loadedFrontAssets);

        setBackAssets(loadedBackAssets);



        if (loadedCharacters.length > 0) {

          const defaultId = normalizeCharacterId(DEFAULT_EDITOR_CHARACTER_ID);

          const defaultCharacter =

            loadedCharacters.find((c) => c.id === defaultId) ??

            loadedCharacters.find((c) =>

              c.name.toLowerCase().includes("trash-man")

            ) ??

            loadedCharacters[0];



          const resolved = resolveCharacterSelection(

            defaultCharacter.id,

            loadedCharacters,

            loadedFrontAssets,

            loadedBackAssets,

            loadedRepoDesigns

          );

          if (resolved) {

            setSelectedCharacterId(resolved.character.id);

            setMeta(resolved.meta);

            setDesign(resolved.design);

            if (resolved.frontFilename) {

              setSelectedFrontFilename(resolved.frontFilename);

            }

            setSelectedBackFilename(resolved.backFilename);

          }

        } else if (loadedFrontAssets.length > 0) {

          setSelectedFrontFilename(loadedFrontAssets[0].filename);

          setDesign(
            withFrontDefaults(
              mergeCharacterDesign(
                null,
                loadedFrontAssets[0].filename,
                loadedRepoDesigns
              )
            )
          );

        }

      }
      )

      .finally(() => setLoading(false));

  }, []);



  const selectedFrontAsset = frontAssets.find(

    (a) => a.filename === selectedFrontFilename

  );

  const selectedBackAsset = backAssets.find(

    (a) => a.filename === selectedBackFilename

  );

  const selectedCharacter = characters.find(

    (c) => c.id === selectedCharacterId

  );

  const selectedStatRecord = statRecords.find(

    (r) => r.id === selectedCharacterId

  );

  const selectedGagStatRecord = gagStatRecords.find(

    (r) => r.id === selectedCharacterId

  );

  const metaLocked = Boolean(selectedCharacter);



  const updateSideDesign = useCallback(

    (side: CardSide, patch: Partial<CardDesignConfig["front"]>) => {

      setDesign((prev) => ({

        ...prev,

        [side]: { ...prev[side], ...patch },

      }));

    },

    []

  );



  const updateDesign = useCallback((patch: Partial<CardDesignConfig>) => {

    setDesign((prev) => normalizeCardDesign({ ...prev, ...patch }));

  }, []);



  const updateMeta = useCallback((patch: Partial<EditorMeta>) => {

    setMeta((prev) => ({ ...prev, ...patch }));

  }, []);



  const saveToLocalStorage = useCallback(() => {

    const key = selectedCharacterId
      ? storageKeyForCharacter(selectedCharacterId)
      : selectedFrontFilename;

    if (!key) return;

    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(design));

  }, [selectedCharacterId, selectedFrontFilename, design]);



  const exportJson = useCallback(() => {

    if (!selectedCharacterId) return;

    const payload = buildRepoExportPayload(selectedCharacterId, design, {

      frontFilename: selectedFrontFilename,

      backFilename: selectedBackFilename,

    });

    const blob = new Blob([JSON.stringify(payload, null, 2)], {

      type: "application/json",

    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = `card-design-${selectedCharacterId}-export.json`;

    a.click();

    URL.revokeObjectURL(url);

  }, [selectedFrontFilename, selectedBackFilename, selectedCharacterId, design]);



  const resetDesign = useCallback(() => {

    let next = withFrontDefaults({ ...DEFAULT_CARD_DESIGN });

    if (selectedCharacter) {

      const border = alignmentBorderPatch(selectedCharacter.alignment);

      if (border) {

        next = {

          ...next,

          front: { ...next.front, ...border },

          back: { ...next.back, ...border },

        };

      }

    }

    setDesign(next);

  }, [selectedCharacter]);



  return {

    frontAssets,

    backAssets,

    characters,

    selectedFrontFilename,

    selectRawFrontAsset,

    selectedBackFilename,

    selectRawBackAsset,

    selectedCharacterId,

    selectCharacter,

    selectedCharacter,

    selectedStatRecord,

    selectedGagStatRecord,

    statRecords,

    gagStatRecords,

    selectedFrontAsset,

    selectedBackAsset,

    metaLocked,

    activeSide,

    setActiveSide,

    design,

    meta,

    loading,

    updateSideDesign,

    updateDesign,

    updateMeta,

    saveToLocalStorage,

    exportJson,

    resetDesign,

    /** @deprecated Use frontAssets */

    assets: frontAssets,

    /** @deprecated Use selectedFrontFilename */

    selectedFilename: selectedFrontFilename,

    /** @deprecated Use selectRawFrontAsset */

    selectRawAsset: selectRawFrontAsset,

    /** @deprecated Use selectedFrontAsset */

    selectedAsset: selectedFrontAsset,

  };

}

