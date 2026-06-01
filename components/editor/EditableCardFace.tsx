"use client";

import type { CSSProperties } from "react";
import {
  getBackgroundPreset,
  getBorderPreset,
  getFontPreset,
} from "@/constants/card-design-presets";
import { CardPublisherLogo } from "@/components/cards/CardPublisherLogo";
import { formatTierPowerLine } from "@/lib/card-power-summary";
import { borderCssVarsWithGlow } from "@/lib/border-glow";
import { formatCharacterBackHeaderLines } from "@/lib/format-character-home";
import { CardStatBlocks } from "@/components/cards/CardStatBlocks";
import type { GagStatDisplay } from "@/types/character-gag-stats";
import type { CardStats } from "@/types/card";
import type { CardDesignConfig, CardSide } from "@/types/card-design";
import type { HomePlane, HomeRegion } from "@/types/character";
import styles from "./editor.module.css";

export interface EditorCardMeta {
  displayName: string;
  cardId: string;
  alignment: string;
  tier: number;
  realm: HomeRegion;
  home_plane: HomePlane;
  home_location: string;
  home_district: string;
  description: string;
  seriesTitle: string;
  flavorText?: string;
  stats: CardStats;
  gagStat?: GagStatDisplay | null;
}

interface EditableCardFaceProps {
  side: CardSide;
  portraitUrl: string;
  backPortraitUrl?: string;
  meta: EditorCardMeta;
  design: CardDesignConfig;
}

export function EditableCardFace({
  side,
  portraitUrl,
  backPortraitUrl,
  meta,
  design,
}: EditableCardFaceProps) {
  const sideDesign = side === "front" ? design.front : design.back;
  const border = getBorderPreset(sideDesign.borderId);
  const background = getBackgroundPreset(sideDesign.backgroundId);
  const font = getFontPreset(sideDesign.fontId);
  const isFoil = sideDesign.backgroundId === "foil-shimmer";

  const borderGlowPercent =
    side === "front"
      ? Number.isFinite(design.frontBorderGlow)
        ? design.frontBorderGlow
        : 100
      : Number.isFinite(design.backBorderGlow)
        ? design.backBorderGlow
        : 45;

  const borderStyle = {
    ...borderCssVarsWithGlow(border.cssVars, borderGlowPercent),
    fontFamily: font.family,
    textTransform: side === "back" ? "none" : font.nameTransform,
    letterSpacing: font.letterSpacing,
  } as CSSProperties;

  if (side === "front") {
    const layoutClass =
      sideDesign.layoutId === "front-banner"
        ? styles.layoutFrontBanner
        : sideDesign.layoutId === "front-minimal"
          ? styles.layoutFrontMinimal
          : styles.layoutFrontClassic;

    return (
      <div
        className={`${styles.cardCanvas} ${layoutClass}`}
        style={borderStyle}
      >
        <div
          className={`${styles.cardFace} ${isFoil ? styles.foilAnim : ""}`}
          style={background.style}
        >
          <div
            className={styles.portraitZone}
            style={{
              transform: `scale(${design.portraitScale / 100})`,
              transformOrigin: "center center",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portraitUrl}
              alt=""
              style={{ objectFit: design.portraitFit }}
            />
          </div>
          <div
            className={styles.nameplate}
            style={{
              transform: `translate(${Number.isFinite(design.nameOffsetX) ? design.nameOffsetX : 6}px, ${-(Number.isFinite(design.nameOffsetY) ? design.nameOffsetY : 6)}px)`,
            }}
          >
            <h3 className={styles.characterName}>{meta.displayName}</h3>
          </div>
        </div>
        <div className={styles.cardBorder} aria-hidden />
        <CardPublisherLogo
          className={styles.editorPublisherLogo}
          scale={design.logoScale}
          offsetX={design.logoOffsetX}
          offsetY={design.logoOffsetY}
        />
      </div>
    );
  }

  const backLayoutClass =
    sideDesign.layoutId === "back-compact"
      ? styles.layoutBackCompact
      : sideDesign.layoutId === "back-lore"
        ? styles.layoutBackLore
        : "";

  const backOgScale = Number.isFinite(design.backOgScale)
    ? design.backOgScale
    : 70;
  const backMetaFontSize = Number.isFinite(design.backMetaFontSize)
    ? design.backMetaFontSize
    : 80;
  const backDescriptionFontSize = Number.isFinite(design.backDescriptionFontSize)
    ? design.backDescriptionFontSize
    : 80;
  const backStatsFontSize = Number.isFinite(design.backStatsFontSize)
    ? design.backStatsFontSize
    : 80;
  const backGhostOpacity = Number.isFinite(design.backGhostOpacity)
    ? design.backGhostOpacity
    : 40;
  const backGhostOffsetX = Number.isFinite(design.backGhostOffsetX)
    ? design.backGhostOffsetX
    : 0;
  const backGhostOffsetY = Number.isFinite(design.backGhostOffsetY)
    ? design.backGhostOffsetY
    : 0;
  const ghostOffsetX = backGhostOffsetX;
  const ghostOffsetY = backGhostOffsetY;
  const ghostScale = design.portraitScale / 100;

  const sectionFontStyle = (percent: number): CSSProperties => ({
    fontSize: `calc(0.75rem * ${percent / 100})`,
  });

  const { idAlignmentLine, homeLine } = formatCharacterBackHeaderLines({
    cardId: meta.cardId,
    alignment: meta.alignment as Alignment,
    home_plane: meta.home_plane,
    home_location: meta.home_location,
    home_district: meta.home_district,
  });

  return (
    <div
      className={`${styles.cardCanvas} ${backLayoutClass}`}
      style={borderStyle}
    >
      <div
        className={`${styles.cardFace} ${styles.cardFaceBack} ${styles.cardFaceBackSentence} ${isFoil ? styles.foilAnim : ""}`}
        style={background.style}
      >
        {portraitUrl ? (
          <div
            className={styles.backGhostLayer}
            style={{ opacity: backGhostOpacity / 100 }}
            aria-hidden
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className={styles.backGhostImage}
              src={portraitUrl}
              alt=""
              style={{
                objectFit: design.portraitFit,
                transform: `translate(calc(50% + ${ghostOffsetX}px), calc(50% - ${ghostOffsetY}px)) scale(${ghostScale})`,
              }}
            />
          </div>
        ) : null}
        {backPortraitUrl ? (
          <div
            className={styles.backOgFrame}
            style={
              {
                "--og-scale": backOgScale / 100,
              } as CSSProperties
            }
          >
            <div className={styles.backOgScaler}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={backPortraitUrl} alt="" />
            </div>
          </div>
        ) : null}
        <div className={styles.backBody}>
          <div className={styles.backMain}>
            <header
              className={styles.backHeader}
              style={sectionFontStyle(backMetaFontSize)}
            >
              <p className={styles.backText}>{idAlignmentLine}</p>
              <p className={styles.backText}>{homeLine}</p>
            </header>
            <div
              className={styles.backSectionDivider}
              style={sectionFontStyle(backDescriptionFontSize)}
            >
              <p className={styles.backText}>{meta.description}</p>
            </div>
            <div
              className={styles.backStatsSection}
              style={sectionFontStyle(backStatsFontSize)}
            >
              <p className={`${styles.backText} ${styles.tierPowerLine}`}>
                {formatTierPowerLine(meta.stats, meta.tier)}
              </p>
              <CardStatBlocks
                className={styles.backText}
                stats={meta.stats}
                gagStat={meta.gagStat}
              />
            </div>
            {meta.flavorText ? (
              <p className={styles.flavorText}>{meta.flavorText}</p>
            ) : null}
          </div>
          <footer className={styles.backFooter}>
            <p className={styles.seriesTitle}>{meta.seriesTitle}</p>
          </footer>
        </div>
      </div>
      <div className={styles.cardBorder} aria-hidden />
    </div>
  );
}
