import React from "react";
import {AbsoluteFill, Img} from "remotion";
import {DefaultSafarLogo} from "./QuizVideo";
import {TemplateBackground} from "./TemplateVisuals";
import {DEFAULT_BRAND_LOGO_STATIC} from "./layout";
import {getQuizTemplate} from "./templates";
import type {AspectRatio, TemplateId} from "./types";

export type QuizThumbnailProps = {
  aspectRatio?: AspectRatio;
  templateId: TemplateId;
  titleText: string;
  brandName: string;
  brandLogoSrc: string;
  topicImageSrc?: string;
  partLabel?: string;
  questionCount?: number;
};

function computeTitleFontSize(title: string, isLandscape: boolean, hasImage: boolean): number {
  const len = title.trim().length;
  if (isLandscape) {
    if (len <= 20) return hasImage ? 82 : 94;
    if (len <= 34) return hasImage ? 70 : 82;
    if (len <= 52) return hasImage ? 60 : 70;
    if (len <= 76) return hasImage ? 50 : 58;
    return hasImage ? 44 : 50;
  }
  if (hasImage) {
    if (len <= 22) return 76;
    if (len <= 36) return 66;
    if (len <= 56) return 56;
    return 48;
  }
  // Exact original 9:16 sizing when no topic image is selected
  if (len <= 20) return 94;
  if (len <= 34) return 82;
  if (len <= 52) return 70;
  if (len <= 76) return 60;
  return 52;
}

export const QuizThumbnail: React.FC<QuizThumbnailProps> = ({
  aspectRatio = "9:16",
  templateId,
  titleText,
  brandName,
  brandLogoSrc,
  topicImageSrc,
  partLabel,
  questionCount,
}) => {
  const template = getQuizTemplate(templateId);
  const cleanTitle = titleText.trim() || brandName.trim() || "GK Quiz Challenge";
  const cleanBrand = brandName.trim() || "GK Quiz";
  const isCustomLogo =
    Boolean(brandLogoSrc) && brandLogoSrc !== DEFAULT_BRAND_LOGO_STATIC;
  const hasTopicImage = Boolean(topicImageSrc && topicImageSrc.trim());
  const isLandscape = aspectRatio === "16:9";
  const titleFontSize = computeTitleFontSize(cleanTitle, isLandscape, hasTopicImage);

  // === 16:9 HORIZONTAL THUMBNAIL (Title LEFT, Topic Image RIGHT) ===
  if (isLandscape) {
    const logoSize = hasTopicImage ? 92 : 250;
    return (
      <AbsoluteFill
        style={{
          fontFamily: template.fontFamily,
          overflow: "hidden",
        }}
      >
        <TemplateBackground template={template} />

        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "68px 84px",
            gap: 64,
          }}
        >
          {/* LEFT: Brand + Part Chip + Hero Title + CTA */}
          <div
            style={{
              flex: hasTopicImage ? 1.18 : 1.35,
              minWidth: 0,
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              alignItems: "flex-start",
              textAlign: "left",
            }}
          >
            {/* Brand pill */}
            <div style={{display: "flex", alignItems: "center", gap: 20}}>
              {hasTopicImage ? (
                <div
                  style={{
                    width: logoSize,
                    height: logoSize,
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: `5px solid ${template.logoRingColor}`,
                    background: "#0f172a",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {isCustomLogo ? (
                    <Img
                      src={brandLogoSrc}
                      style={{width: "100%", height: "100%", objectFit: "cover"}}
                    />
                  ) : (
                    <DefaultSafarLogo size={logoSize - 10} />
                  )}
                </div>
              ) : null}
              <div
                style={{
                  padding: "12px 32px",
                  borderRadius: 999,
                  background: template.brandBg,
                  border: `3px solid ${template.brandBorder}`,
                  color: template.brandText,
                  fontSize: 38,
                  fontWeight: 800,
                  boxShadow: "0 12px 28px rgba(0,0,0,0.28)",
                }}
              >
                {cleanBrand}
              </div>
              {partLabel ? (
                <div
                  style={{
                    padding: "12px 34px",
                    borderRadius: 999,
                    background: template.titleChipBg,
                    color: template.titleChipText,
                    fontSize: 36,
                    fontWeight: 900,
                    letterSpacing: 1.5,
                    boxShadow: "0 12px 28px rgba(0,0,0,0.34)",
                  }}
                >
                  {partLabel}
                </div>
              ) : null}
            </div>

            {/* Hero Title Card */}
            <div
              style={{
                width: "100%",
                padding: "46px 48px",
                borderRadius: Math.max(28, template.questionRadius + 6),
                background: template.questionBg,
                border: `6px solid ${template.questionBorder}`,
                boxShadow: template.questionShadow,
                color: template.questionText,
                fontSize: titleFontSize,
                fontWeight: 900,
                lineHeight: 1.22,
                wordBreak: "break-word",
              }}
            >
              {cleanTitle}
            </div>

            {/* Bottom CTA Badge */}
            <div
              style={{
                padding: "16px 42px",
                borderRadius: 999,
                background: template.badgeBg,
                color: template.badgeText,
                fontSize: 40,
                fontWeight: 900,
                boxShadow: "0 14px 32px rgba(0,0,0,0.34)",
              }}
            >
              {questionCount && questionCount > 0
                ? `${questionCount} सवाल • कितने सही होंगे?`
                : "GK Quiz Challenge"}
            </div>
          </div>

          {/* RIGHT: Topic Image (when uploaded) OR Large Brand Logo Crest */}
          <div
            style={{
              flex: hasTopicImage ? 0.95 : 0.65,
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {hasTopicImage && topicImageSrc ? (
              <div
                style={{
                  width: "100%",
                  height: 760,
                  borderRadius: 36,
                  overflow: "hidden",
                  border: `8px solid ${template.logoRingColor}`,
                  boxShadow: template.isLightTheme
                    ? "0 24px 56px rgba(15, 23, 42, 0.28)"
                    : `0 28px 70px rgba(0, 0, 0, 0.65), 0 0 46px ${template.logoRingColor}55`,
                  background: "#0f172a",
                }}
              >
                <Img
                  src={topicImageSrc}
                  style={{width: "100%", height: "100%", objectFit: "cover"}}
                />
              </div>
            ) : (
              <div
                style={{
                  width: 380,
                  height: 380,
                  borderRadius: "50%",
                  overflow: "hidden",
                  border: `12px solid ${template.logoRingColor}`,
                  boxShadow: template.isLightTheme
                    ? "0 24px 56px rgba(15, 23, 42, 0.28)"
                    : `0 28px 72px rgba(0, 0, 0, 0.65), 0 0 58px ${template.logoRingColor}66`,
                  background: "#0f172a",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isCustomLogo ? (
                  <Img
                    src={brandLogoSrc}
                    style={{width: "100%", height: "100%", objectFit: "cover"}}
                  />
                ) : (
                  <DefaultSafarLogo size={356} />
                )}
              </div>
            )}
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // === 9:16 VERTICAL THUMBNAIL ===
  // When NO topic image is chosen, render the EXACT original v0.8.0 layout!
  if (!hasTopicImage) {
    const logoSize = 260;
    return (
      <AbsoluteFill
        style={{
          fontFamily: template.fontFamily,
          overflow: "hidden",
        }}
      >
        <TemplateBackground template={template} />

        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "130px 76px 260px 76px",
            textAlign: "center",
          }}
        >
          {/* Top Brand Crest */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
            }}
          >
            <div
              style={{
                width: logoSize,
                height: logoSize,
                borderRadius: "50%",
                overflow: "hidden",
                border: `10px solid ${template.logoRingColor}`,
                boxShadow: template.isLightTheme
                  ? "0 24px 52px rgba(15, 23, 42, 0.28)"
                  : `0 26px 66px rgba(0, 0, 0, 0.65), 0 0 54px ${template.logoRingColor}66`,
                background: "#0f172a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isCustomLogo ? (
                <Img
                  src={brandLogoSrc}
                  style={{width: "100%", height: "100%", objectFit: "cover"}}
                />
              ) : (
                <DefaultSafarLogo size={logoSize - 20} />
              )}
            </div>

            <div
              style={{
                padding: "14px 36px",
                borderRadius: 999,
                background: template.brandBg,
                border: `3px solid ${template.brandBorder}`,
                color: template.brandText,
                fontSize: 42,
                fontWeight: 800,
                letterSpacing: 0.5,
                boxShadow: "0 12px 32px rgba(0,0,0,0.28)",
              }}
            >
              {cleanBrand}
            </div>
          </div>

          {/* Center Hero Title Card */}
          <div
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 32,
            }}
          >
            {partLabel ? (
              <div
                style={{
                  padding: "16px 46px",
                  borderRadius: 999,
                  background: template.titleChipBg,
                  color: template.titleChipText,
                  fontSize: 52,
                  fontWeight: 900,
                  letterSpacing: 2,
                  boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
                }}
              >
                {partLabel}
              </div>
            ) : null}

            <div
              style={{
                width: "100%",
                padding: "56px 48px",
                borderRadius: Math.max(28, template.questionRadius + 8),
                background: template.questionBg,
                border: `6px solid ${template.questionBorder}`,
                boxShadow: template.questionShadow,
                color: template.questionText,
                fontSize: titleFontSize,
                fontWeight: 900,
                lineHeight: 1.24,
                wordBreak: "break-word",
              }}
            >
              {cleanTitle}
            </div>
          </div>

          {/* Bottom CTA Badge (above Shorts bottom safe zone) */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 20,
            }}
          >
            <div
              style={{
                padding: "18px 46px",
                borderRadius: 999,
                background: template.badgeBg,
                color: template.badgeText,
                fontSize: 44,
                fontWeight: 900,
                boxShadow: "0 14px 36px rgba(0,0,0,0.35)",
              }}
            >
              {questionCount && questionCount > 0
                ? `${questionCount} सवाल • कितने सही होंगे?`
                : "GK Quiz Challenge"}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // === 9:16 VERTICAL THUMBNAIL WITH TOPIC IMAGE (smaller logo, large image above title) ===
  const smallLogoSize = 112;
  return (
    <AbsoluteFill
      style={{
        fontFamily: template.fontFamily,
        overflow: "hidden",
      }}
    >
      <TemplateBackground template={template} />

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "78px 68px 210px 68px",
          gap: 28,
          textAlign: "center",
        }}
      >
        {/* Compact Brand Row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              width: smallLogoSize,
              height: smallLogoSize,
              borderRadius: "50%",
              overflow: "hidden",
              border: `6px solid ${template.logoRingColor}`,
              boxShadow: "0 14px 34px rgba(0,0,0,0.45)",
              background: "#0f172a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {isCustomLogo ? (
              <Img
                src={brandLogoSrc}
                style={{width: "100%", height: "100%", objectFit: "cover"}}
              />
            ) : (
              <DefaultSafarLogo size={smallLogoSize - 12} />
            )}
          </div>
          <div
            style={{
              padding: "12px 32px",
              borderRadius: 999,
              background: template.brandBg,
              border: `3px solid ${template.brandBorder}`,
              color: template.brandText,
              fontSize: 38,
              fontWeight: 800,
              boxShadow: "0 12px 28px rgba(0,0,0,0.28)",
            }}
          >
            {cleanBrand}
          </div>
        </div>

        {/* Large Topic Image ABOVE Title */}
        <div
          style={{
            width: "100%",
            height: 620,
            borderRadius: 34,
            overflow: "hidden",
            border: `7px solid ${template.logoRingColor}`,
            boxShadow: template.isLightTheme
              ? "0 22px 50px rgba(15, 23, 42, 0.28)"
              : `0 26px 66px rgba(0, 0, 0, 0.62), 0 0 42px ${template.logoRingColor}55`,
            background: "#0f172a",
          }}
        >
          <Img
            src={topicImageSrc ?? ""}
            style={{width: "100%", height: "100%", objectFit: "cover"}}
          />
        </div>

        {/* Part Chip + Title Card */}
        <div
          style={{
            width: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
          }}
        >
          {partLabel ? (
            <div
              style={{
                padding: "12px 40px",
                borderRadius: 999,
                background: template.titleChipBg,
                color: template.titleChipText,
                fontSize: 44,
                fontWeight: 900,
                letterSpacing: 1.8,
                boxShadow: "0 14px 34px rgba(0,0,0,0.4)",
              }}
            >
              {partLabel}
            </div>
          ) : null}

          <div
            style={{
              width: "100%",
              padding: "40px 42px",
              borderRadius: Math.max(26, template.questionRadius + 6),
              background: template.questionBg,
              border: `6px solid ${template.questionBorder}`,
              boxShadow: template.questionShadow,
              color: template.questionText,
              fontSize: titleFontSize,
              fontWeight: 900,
              lineHeight: 1.24,
              wordBreak: "break-word",
            }}
          >
            {cleanTitle}
          </div>
        </div>

        {/* Bottom CTA Badge */}
        <div
          style={{
            padding: "16px 44px",
            borderRadius: 999,
            background: template.badgeBg,
            color: template.badgeText,
            fontSize: 42,
            fontWeight: 900,
            boxShadow: "0 14px 34px rgba(0,0,0,0.34)",
          }}
        >
          {questionCount && questionCount > 0
            ? `${questionCount} सवाल • कितने सही होंगे?`
            : "GK Quiz Challenge"}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
