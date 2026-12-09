"use client"

import { useState } from "react"
import { CREATIVE_LAYOUTS, LAYOUT_CATEGORIES } from "@/lib/exportLayouts"
import { CreativeLayoutPreview } from "./CreativeLayout"
import paletteStyles from "./ExportPalette.module.css"
import styles from "./ExportControls.module.css"

function renderClassicPreview({ id, colors: c, poem, previewLines, storyLines, loveLines, showAuthor, displayAuthor, showTitle, titlePosition, showDecorText, decorText }) {
  const isBottom = titlePosition === "bottom"

  if (id === "siteview") {
    return (
      <div className="template-preview template-preview-siteview" style={{ background: c.bg, color: c.text }}>
        {showTitle && !isBottom && (
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "14px", fontWeight: "bold", marginBottom: "4px", color: c.accent }}>{poem.title}</div>
        )}
        <div className="siteview-border-line" style={{ fontFamily: "'Playfair Display',serif", fontSize: "12px", lineHeight: 1.6, fontStyle: "italic", paddingLeft: "8px", borderLeft: `3px solid ${c.accent}` }}>
          {previewLines.map((l, i) => <div key={i}>{l || <br />}</div>)}
        </div>
        {showTitle && isBottom && (
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "14px", fontWeight: "bold", marginTop: "8px", color: c.accent }}>{poem.title}</div>
        )}
        <div style={{ marginTop: "10px", fontSize: "9px", opacity: showAuthor ? 0.6 : 0, transition: "opacity 0.2s" }}>— {displayAuthor}</div>
      </div>
    )
  }

  if (id === "minimal") {
    return (
      <div className="template-preview template-preview-minimal" style={{ background: c.bg, color: c.text, textAlign: "center", alignItems: "center" }}>
        {showTitle && !isBottom && (
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "14px", fontWeight: 500, marginBottom: "6px" }}>{poem.title}</div>
        )}
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "11px", lineHeight: 1.7 }}>
          {previewLines.map((l, i) => <div key={i}>{l || <br />}</div>)}
        </div>
        {showTitle && isBottom && (
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "14px", fontWeight: 500, marginTop: "8px" }}>{poem.title}</div>
        )}
        <div style={{ marginTop: "10px", fontSize: "8px", letterSpacing: "0.08em", textTransform: "uppercase", opacity: showAuthor ? 0.55 : 0, transition: "opacity 0.2s" }}>— {displayAuthor}</div>
      </div>
    )
  }

  if (id === "dark") {
    return (
      <div className="template-preview template-preview-dark" style={{ background: c.bg, color: c.text }}>
        {showTitle && !isBottom && (
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "14px", fontWeight: "bold", marginBottom: "4px" }}>{poem.title}</div>
        )}
        <div className="dark-border-line" style={{ fontFamily: "'Playfair Display',serif", fontSize: "12px", lineHeight: 1.6, fontStyle: "italic", paddingLeft: "8px", borderLeft: `2px solid ${c.accent}` }}>
          {previewLines.map((l, i) => <div key={i}>{l || <br />}</div>)}
        </div>
        {showTitle && isBottom && (
          <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "14px", fontWeight: "bold", marginTop: "8px" }}>{poem.title}</div>
        )}
        <div style={{ marginTop: "10px", fontSize: "9px", color: c.accent, opacity: showAuthor ? 0.9 : 0, transition: "opacity 0.2s" }}>— {displayAuthor}</div>
      </div>
    )
  }

  if (id === "love") {
    return (
      <div className="template-preview template-preview-love" style={{ background: c.bg, color: c.text }}>
        <div className="love-leaf" style={{ position: "absolute", right: "14px", top: "14px", opacity: 0.15, fontSize: "40px", color: c.accent }}>❧</div>
        {showTitle && !isBottom && (
          <div className="love-title" style={{ fontFamily: "'Playfair Display',serif", fontSize: "16px", fontWeight: 700, color: c.accent, lineHeight: 1.1, marginBottom: "10px", textTransform: "uppercase" }}>{poem.title}</div>
        )}
        <div style={{ fontSize: "9px", opacity: 0.75, lineHeight: 1.7, fontStyle: "italic" }}>
          {loveLines.map((l, i) => <div key={i}>{l || <br />}</div>)}
        </div>
        {showTitle && isBottom && (
          <div className="love-title" style={{ fontFamily: "'Playfair Display',serif", fontSize: "16px", fontWeight: 700, color: c.accent, lineHeight: 1.1, marginTop: "10px", textTransform: "uppercase" }}>{poem.title}</div>
        )}
      </div>
    )
  }

  // story
  const storyFooter = showDecorText ? (decorText ?? "verse.app").trim() : ""
  return (
    <div className="template-preview template-preview-story" style={{ background: c.bg, color: c.text }}>
      {showTitle && !isBottom && (
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "14px", fontWeight: "bold", marginBottom: "6px", textAlign: "center" }}>{poem.title}</div>
      )}
      <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "12px", lineHeight: 1.8, fontStyle: "italic", textAlign: "center" }}>
        {storyLines.map((l, i) => <div key={i}>{l || <br />}</div>)}
      </div>
      {showTitle && isBottom && (
        <div style={{ fontFamily: "'Playfair Display',serif", fontSize: "14px", fontWeight: "bold", marginTop: "8px", textAlign: "center" }}>{poem.title}</div>
      )}
      <div style={{ fontSize: "9px", opacity: showAuthor ? 0.6 : 0, transition: "opacity 0.2s", textAlign: "center", marginTop: "10px" }}>— {displayAuthor}</div>
      {storyFooter && (
        <div style={{ fontSize: "8px", opacity: 0.45, textAlign: "center", marginTop: "6px", fontFamily: "'Inter', sans-serif" }}>{storyFooter}</div>
      )}
    </div>
  )
}

export default function ExportTemplateList({
  poem,
  templateColors,
  selectedTemplate,
  colorIndex,
  onSelectTemplate,
  onSelectColor,
  showAuthor,
  displayAuthor,
  showTitle,
  titlePosition,
  showDecorText,
  customDecorTexts,
  cardWidth = 280,
}) {
  const [activeCategory, setActiveCategory] = useState("all")

  const previewLines = poem.fullText.split("\n").slice(0, 4)
  const storyLines = poem.fullText.split("\n").slice(0, 2)
  const loveLines = poem.fullText.split("\n").slice(1, 3)

  const classicById = {
    siteview: { id: "siteview", title: "Site view", desc: "As seen on Verse", category: "classic", defaultTitlePosition: "top", defaultDecorText: null },
    minimal: { id: "minimal", title: "Minimal", desc: "Quiet gallery rule", category: "classic", defaultTitlePosition: "top", defaultDecorText: null },
    dark: { id: "dark", title: "Dark cinematic", desc: "Deep and moody", category: "classic", defaultTitlePosition: "top", defaultDecorText: null },
    love: { id: "love", title: "Love letter", desc: "Elegant romance", category: "classic", defaultTitlePosition: "top", defaultDecorText: null },
    story: { id: "story", title: "Story format", desc: "Instagram 9:16", category: "classic", defaultTitlePosition: "top", defaultDecorText: "verse.app" },
  }

  const orderedTemplates = [
    classicById.siteview,
    ...CREATIVE_LAYOUTS.filter(l => l.category === "new"),
    ...CREATIVE_LAYOUTS.filter(l => l.category === "experimental"),
    ...CREATIVE_LAYOUTS.filter(l => l.category !== "new" && l.category !== "experimental"),
    classicById.minimal,
    classicById.dark,
    classicById.love,
    classicById.story,
  ]

  const visibleTemplates = orderedTemplates.filter(tmpl => {
    if (activeCategory === "all") return true
    if (activeCategory === "bottom") return tmpl.defaultTitlePosition === "bottom"
    return tmpl.category === activeCategory
  })

  return (
    <div>
      <div className={styles.filterRow} role="tablist" aria-label="Layout categories">
        {LAYOUT_CATEGORIES.map(cat => {
          const isActive = activeCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.filterPill} ${isActive ? styles.filterPillActive : ""}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.label}
            </button>
          )
        })}
      </div>

      <div className={styles.carousel + " template-carousel"}>
        {visibleTemplates.map(tmpl => {
          const isSelected = selectedTemplate === tmpl.id
          const palettes = templateColors[tmpl.id] || templateColors.siteview
          const previewColors = isSelected ? (palettes[colorIndex] || palettes[0]) : palettes[0]
          const effectiveTitlePos = isSelected ? titlePosition : (tmpl.defaultTitlePosition || "top")
          const effectiveDecorText = customDecorTexts?.[tmpl.id] !== undefined
            ? customDecorTexts[tmpl.id]
            : tmpl.defaultDecorText
          const isCreative = CREATIVE_LAYOUTS.some(l => l.id === tmpl.id)

          return (
            <div
              key={tmpl.id}
              className={`template-card ${isSelected ? "selected" : ""}`}
              onClick={() => onSelectTemplate(tmpl.id)}
              tabIndex={0}
              role="button"
              aria-pressed={isSelected}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  onSelectTemplate(tmpl.id)
                }
              }}
              style={{ flex: `0 0 ${cardWidth}px`, scrollSnapAlign: "start" }}
            >
              {isCreative ? (
                <CreativeLayoutPreview
                  template={tmpl.id}
                  colors={previewColors}
                  poem={poem}
                  showAuthor={showAuthor}
                  displayAuthor={displayAuthor}
                  showTitle={showTitle}
                  titlePosition={effectiveTitlePos}
                  showDecorText={showDecorText}
                  decorText={effectiveDecorText}
                />
              ) : (
                renderClassicPreview({
                  id: tmpl.id,
                  colors: previewColors,
                  poem,
                  previewLines,
                  storyLines,
                  loveLines,
                  showAuthor,
                  displayAuthor,
                  showTitle,
                  titlePosition: effectiveTitlePos,
                  showDecorText,
                  decorText: effectiveDecorText,
                })
              )}

              <div className="template-info">
                <div>
                  <div className="template-info-name">{tmpl.title}</div>
                  <div className="template-info-desc">{tmpl.desc}</div>
                </div>
                {isSelected ? (
                  <div className="card-palette" style={{ display: "flex", gap: "6px", flexWrap: "wrap", maxWidth: "72px" }}>
                    {palettes.map((c, idx) => (
                      <button
                        type="button"
                        key={idx}
                        className={paletteStyles.swatch}
                        aria-label={`${tmpl.title}: ${c.label || `Palette ${idx + 1}`}`}
                        aria-pressed={idx === colorIndex}
                        onKeyDown={e => e.stopPropagation()}
                        onClick={(e) => { e.stopPropagation(); onSelectColor(idx) }}
                        style={{
                          background: c.bg,
                          border: `1px solid ${idx === colorIndex ? "var(--accent)" : c.text}`,
                          opacity: idx === colorIndex ? "1" : "0.6",
                          width: "18px",
                          height: "18px",
                          borderRadius: "50%",
                          cursor: "pointer",
                          boxShadow: idx === colorIndex ? "0 0 0 2px var(--bg-card)" : "none",
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <i className="ti ti-download" style={{ fontSize: "14px", color: "var(--text-tertiary)" }} aria-hidden="true"></i>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
