import React from "react";
import {AbsoluteFill, Img} from "remotion";
import {DefaultSafarLogo} from "./QuizVideo";
import {TemplateBackground} from "./TemplateVisuals";
import {DEFAULT_BRAND_LOGO_STATIC} from "./layout";
import {getQuizTemplate} from "./templates";
import type {TemplateId} from "./types";

export type QuizThumbnailProps = {
  templateId: TemplateId;
  titleText: string;
  brandName: string;
  brandLogoSrc: string;
  partLabel?: string;
  questionCount?: number;
};

function computeTitleFontSize(title: string): number {
  const len = title.trim().length;
  if (len <= 20) return 94;
  if (len <= 34) return 82;
  if (len <= 52) return 70;
  if (len <= 76) return 60;
  return 52;
}

export const QuizThumbnail: React.FC<QuizThumbnailProps> = ({
  templateId,
  titleText,
  brandName,
  brandLogoSrc,
  partLabel,
  questionCount,
}) => {
  const template = getQuizTemplate(templateId);
  const cleanTitle = titleText.trim() || brandName.trim() || "GK Quiz Challenge";
  const cleanBrand = brandName.trim() || "GK Quiz";
  const isCustomLogo =
    Boolean(brandLogoSrc) && brandLogoSrc !== DEFAULT_BRAND_LOGO_STATIC;
  const titleFontSize = computeTitleFontSize(cleanTitle);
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
};
