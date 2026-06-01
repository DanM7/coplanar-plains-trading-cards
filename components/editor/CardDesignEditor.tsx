"use client";

import {
  BACKGROUND_PRESETS,
  BORDER_PRESETS,
  FONT_PRESETS,
  LAYOUT_PRESETS,
} from "@/constants/card-design-presets";
import { SERIES_TITLES, DEFAULT_SERIES_ID } from "@/constants/series";
import { useCardDesignEditor } from "@/hooks/useCardDesignEditor";
import { CharacterStatsPanel } from "./CharacterStatsPanel";
import { CollapsibleSection } from "./CollapsibleSection";
import type { CardStats } from "@/types/card";
import { EditableCardFace } from "./EditableCardFace";
import { TextOffsetControl } from "./TextOffsetControl";
import styles from "./editor.module.css";

export function CardDesignEditor() {
  const {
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
  } = useCardDesignEditor();

  const sideDesign = activeSide === "front" ? design.front : design.back;
  const layoutOptions = LAYOUT_PRESETS.filter((l) => l.side === activeSide);

  if (loading) {
    return <p className={styles.hint}>Loading characters and raw assets…</p>;
  }

  if (characters.length === 0) {
    return (
      <p className={styles.hint}>
        No characters in <code>data/character_descriptions.json</code>.
      </p>
    );
  }

  const portraitUrl = selectedFrontAsset?.url ?? "";
  const backPortraitUrl = selectedBackAsset?.url ?? "";

  const cardBackStats: CardStats = selectedStatRecord
    ? {
        strength: selectedStatRecord.stats.strength,
        speed: selectedStatRecord.stats.speed,
        intelligence: selectedStatRecord.stats.intelligence,
        durability: selectedStatRecord.stats.durability,
        energy_projection: selectedStatRecord.stats.energy_projection,
        skill: selectedStatRecord.stats.skill,
      }
    : selectedCharacter?.stats ?? meta.stats;

  const cardBackTier =
    selectedStatRecord?.tier ?? selectedCharacter?.tier ?? meta.tier;

  const cardBackGagStat = selectedGagStatRecord
    ? {
        name: selectedGagStatRecord.gag_stat_name,
        value: selectedGagStatRecord.gag_stat_value,
      }
    : null;

  return (
    <div className={styles.editor}>
      <aside className={styles.panel}>
        <CollapsibleSection title="Character" defaultOpen>
          <div className={styles.field}>
            <label htmlFor="character-name-select">Name</label>
            <select
              id="character-name-select"
              value={selectedCharacterId ?? ""}
              onChange={(e) => selectCharacter(e.target.value)}
            >
              {characters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.name}
                </option>
              ))}
            </select>
          </div>
          {frontAssets.length > 0 && (
            <div className={styles.field}>
              <label htmlFor="asset-front-select">Raw front image</label>
              <select
                id="asset-front-select"
                value={selectedFrontFilename ?? ""}
                onChange={(e) => selectRawFrontAsset(e.target.value)}
              >
                {frontAssets.map((a) => (
                  <option key={a.filename} value={a.filename}>
                    {a.filename}
                  </option>
                ))}
              </select>
            </div>
          )}
          {backAssets.length > 0 && (
            <div className={styles.field}>
              <label htmlFor="asset-back-select">Raw back image</label>
              <select
                id="asset-back-select"
                value={selectedBackFilename ?? ""}
                onChange={(e) => selectRawBackAsset(e.target.value)}
              >
                <option value="">— None —</option>
                {backAssets.map((a) => (
                  <option key={a.filename} value={a.filename}>
                    {a.filename}
                  </option>
                ))}
              </select>
            </div>
          )}
        </CollapsibleSection>

        <CollapsibleSection
          title="Character stats (character_stats.json)"
          defaultOpen
        >
          <CharacterStatsPanel
            characterId={selectedCharacterId}
            statRecord={selectedStatRecord}
          />
        </CollapsibleSection>

        <CollapsibleSection
          title="Master data (character_descriptions.json)"
          defaultOpen={false}
        >
          <div className={styles.metaFields}>
          {metaLocked && (
            <p className={styles.hint}>
              Lore from <code>data/character_descriptions.json</code>.
            </p>
          )}
          <div className={styles.field}>
            <label htmlFor="meta-name">Name</label>
            <input
              id="meta-name"
              value={meta.displayName}
              readOnly={metaLocked}
              className={metaLocked ? styles.readOnly : undefined}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="meta-id">Card #</label>
            <input
              id="meta-id"
              value={meta.cardId}
              readOnly={metaLocked}
              className={metaLocked ? styles.readOnly : undefined}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="meta-alignment">Alignment</label>
            <input
              id="meta-alignment"
              value={meta.alignment}
              readOnly={metaLocked}
              className={metaLocked ? styles.readOnly : undefined}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="meta-realm">Realm</label>
            <input
              id="meta-realm"
              value={meta.realm}
              readOnly={metaLocked}
              className={metaLocked ? styles.readOnly : undefined}
            />
          </div>
          {selectedCharacter && (
            <>
              <div className={styles.field}>
                <label htmlFor="meta-plane">Home plane</label>
                <input
                  id="meta-plane"
                  value={selectedCharacter.home_plane}
                  readOnly
                  className={styles.readOnly}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="meta-location">Location</label>
                <input
                  id="meta-location"
                  value={selectedCharacter.home_location}
                  readOnly
                  className={styles.readOnly}
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="meta-district">District</label>
                <input
                  id="meta-district"
                  value={selectedCharacter.home_district}
                  readOnly
                  className={styles.readOnly}
                />
              </div>
            </>
          )}
          <div className={styles.field}>
            <label htmlFor="meta-desc">Description (back)</label>
            <textarea
              id="meta-desc"
              value={meta.description}
              readOnly={metaLocked}
              className={metaLocked ? styles.readOnly : undefined}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="meta-flavor">Flavor text (design only)</label>
            <input
              id="meta-flavor"
              value={meta.flavorText}
              onChange={(e) => updateMeta({ flavorText: e.target.value })}
            />
          </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Card styling" defaultOpen>
          <div className={styles.sideToggle}>
            <button
              type="button"
              className={activeSide === "front" ? styles.active : ""}
              onClick={() => setActiveSide("front")}
            >
              Front
            </button>
            <button
              type="button"
              className={activeSide === "back" ? styles.active : ""}
              onClick={() => setActiveSide("back")}
            >
              Back
            </button>
          </div>

        <div className={styles.field}>
          <label htmlFor="layout-select">Layout</label>
          <select
            id="layout-select"
            value={sideDesign.layoutId}
            onChange={(e) =>
              updateSideDesign(activeSide, { layoutId: e.target.value })
            }
          >
            {layoutOptions.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="border-select">Border</label>
          <select
            id="border-select"
            value={sideDesign.borderId}
            onChange={(e) =>
              updateSideDesign(activeSide, { borderId: e.target.value })
            }
          >
            {BORDER_PRESETS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label>Border glow</label>
          <TextOffsetControl
            label="Glow"
            value={
              activeSide === "front"
                ? (design.frontBorderGlow ?? 100)
                : (design.backBorderGlow ?? 45)
            }
            onChange={(value) =>
              updateDesign(
                activeSide === "front"
                  ? { frontBorderGlow: value }
                  : { backBorderGlow: value }
              )
            }
            min={0}
            max={200}
            step={5}
            valueSuffix="%"
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="bg-select">Background</label>
          <select
            id="bg-select"
            value={sideDesign.backgroundId}
            onChange={(e) =>
              updateSideDesign(activeSide, { backgroundId: e.target.value })
            }
          >
            {BACKGROUND_PRESETS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="font-select">Font</label>
          <select
            id="font-select"
            value={sideDesign.fontId}
            onChange={(e) =>
              updateSideDesign(activeSide, { fontId: e.target.value })
            }
          >
            {FONT_PRESETS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </div>

        {activeSide === "back" && (
          <>
            <div className={styles.field}>
              <label>OG image zoom</label>
              <TextOffsetControl
                label="Zoom"
                value={design.backOgScale ?? 70}
                onChange={(backOgScale) => updateDesign({ backOgScale })}
                min={50}
                max={300}
                step={5}
                valueSuffix="%"
              />
            </div>
            <div className={styles.field}>
              <label>Front image ghost (background)</label>
              <TextOffsetControl
                label="Opacity"
                value={design.backGhostOpacity ?? 40}
                onChange={(backGhostOpacity) =>
                  updateDesign({ backGhostOpacity })
                }
                min={0}
                max={100}
                step={5}
                valueSuffix="%"
              />
              <TextOffsetControl
                label="Left / Right"
                value={design.backGhostOffsetX ?? 0}
                onChange={(backGhostOffsetX) =>
                  updateDesign({ backGhostOffsetX })
                }
              />
              <TextOffsetControl
                label="Down / Up"
                value={design.backGhostOffsetY ?? 0}
                onChange={(backGhostOffsetY) =>
                  updateDesign({ backGhostOffsetY })
                }
              />
            </div>
            <div className={styles.field}>
              <label>Metadata font size</label>
              <TextOffsetControl
                label="Metadata"
                value={design.backMetaFontSize ?? 80}
                onChange={(backMetaFontSize) =>
                  updateDesign({ backMetaFontSize })
                }
                min={50}
                max={150}
                step={5}
                valueSuffix="%"
              />
            </div>
            <div className={styles.field}>
              <label>Description font size</label>
              <TextOffsetControl
                label="Description"
                value={design.backDescriptionFontSize ?? 80}
                onChange={(backDescriptionFontSize) =>
                  updateDesign({ backDescriptionFontSize })
                }
                min={50}
                max={150}
                step={5}
                valueSuffix="%"
              />
            </div>
            <div className={styles.field}>
              <label>Stats font size</label>
              <TextOffsetControl
                label="Stats"
                value={design.backStatsFontSize ?? 80}
                onChange={(backStatsFontSize) =>
                  updateDesign({ backStatsFontSize })
                }
                min={50}
                max={150}
                step={5}
                valueSuffix="%"
              />
            </div>
          </>
        )}
        </CollapsibleSection>

        {activeSide === "front" && (
          <CollapsibleSection title="Front tuning" defaultOpen>
            <div className={styles.field}>
              <label htmlFor="portrait-fit">Portrait fit</label>
              <select
                id="portrait-fit"
                value={design.portraitFit}
                onChange={(e) =>
                  updateDesign({
                    portraitFit: e.target.value as "cover" | "contain",
                  })
                }
              >
                <option value="cover">Cover</option>
                <option value="contain">Contain</option>
              </select>
            </div>
            <div className={styles.field}>
              <label htmlFor="portrait-scale">
                Portrait scale ({design.portraitScale}%)
              </label>
              <input
                id="portrait-scale"
                type="range"
                min={80}
                max={120}
                value={design.portraitScale}
                onChange={(e) =>
                  updateDesign({ portraitScale: parseInt(e.target.value, 10) })
                }
              />
            </div>
            <div className={styles.field}>
              <label>Text position</label>
              <TextOffsetControl
                label="Left / Right"
                value={design.nameOffsetX ?? 6}
                onChange={(nameOffsetX) => updateDesign({ nameOffsetX })}
              />
              <TextOffsetControl
                label="Down / Up"
                value={design.nameOffsetY ?? 6}
                onChange={(nameOffsetY) => updateDesign({ nameOffsetY })}
              />
            </div>
            <div className={styles.field}>
              <label>Publisher logo</label>
              <TextOffsetControl
                label="Size"
                value={design.logoScale ?? 270}
                onChange={(logoScale) => updateDesign({ logoScale })}
                min={50}
                max={500}
                step={5}
                valueSuffix="%"
              />
              <TextOffsetControl
                label="Left / Right"
                value={design.logoOffsetX ?? 64}
                onChange={(logoOffsetX) => updateDesign({ logoOffsetX })}
              />
              <TextOffsetControl
                label="Down / Up"
                value={design.logoOffsetY ?? -24}
                onChange={(logoOffsetY) => updateDesign({ logoOffsetY })}
              />
            </div>
          </CollapsibleSection>
        )}

        <p className={styles.hint}>
          Layout saves per character in browser localStorage. Committed tuning
          lives in <code>data/card_editor_designs.json</code> (keyed by character
          id). Export JSON includes a <code>repoFileSnippet</code> to paste into
          that file.
        </p>
      </aside>

      <section className={styles.previewArea}>
        <div className={styles.previewToolbar}>
          <button type="button" onClick={() => setActiveSide("front")}>
            Show front
          </button>
          <button type="button" onClick={() => setActiveSide("back")}>
            Show back
          </button>
          <button type="button" onClick={saveToLocalStorage}>
            Save layout locally
          </button>
          <button type="button" onClick={exportJson}>
            Export JSON
          </button>
          <button type="button" onClick={resetDesign}>
            Reset layout
          </button>
        </div>

        <EditableCardFace
          side={activeSide}
          portraitUrl={portraitUrl}
          backPortraitUrl={backPortraitUrl}
          meta={{
            displayName: meta.displayName,
            cardId: meta.cardId,
            alignment: meta.alignment,
            tier: cardBackTier,
            realm: meta.realm,
            home_plane: selectedCharacter?.home_plane ?? meta.home_plane,
            home_location:
              selectedCharacter?.home_location ?? meta.home_location,
            home_district:
              selectedCharacter?.home_district ?? meta.home_district,
            description: meta.description,
            seriesTitle: SERIES_TITLES[DEFAULT_SERIES_ID],
            flavorText: meta.flavorText || undefined,
            stats: cardBackStats,
            gagStat: cardBackGagStat,
          }}
          design={design}
        />

        <p className={styles.hint}>
          Preview at 300×420px — export final art externally at print resolution.
          Use Export JSON to update the repo record for this character.
        </p>
      </section>
    </div>
  );
}
