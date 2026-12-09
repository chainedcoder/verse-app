import { getLayoutMeta } from "@/lib/exportLayouts"
import ExperimentalLayout, { EXPERIMENTAL_LAYOUT_IDS } from "./ExperimentalLayouts"

const SERIF = "'Playfair Display', Georgia, serif"
const GARAMOND = "'Cormorant Garamond', 'Playfair Display', Georgia, serif"
const SANS = "'Inter', system-ui, sans-serif"
const DISPLAY = "'Syne', 'Inter', sans-serif"
const MONO = "'IBM Plex Mono', 'Courier New', ui-monospace, monospace"

function getActiveDecor(template, showDecorText, decorText) {
  if (!showDecorText) return ""
  const meta = getLayoutMeta(template)
  const value = decorText !== undefined && decorText !== null ? decorText : (meta.defaultDecorText || "")
  return value.trim()
}

function splitFirstChar(text) {
  if (!text) return ["", ""]
  const chars = Array.from(text)
  return [chars[0] || "", chars.slice(1).join("")]
}

/** Shared artwork keeps the layout cards and downloaded artwork consistent. */
export default function CreativeLayout({
  template,
  colors: c,
  poem,
  width,
  showAuthor = true,
  displayAuthor,
  showTitle = true,
  titlePosition,
  showDecorText = true,
  decorText,
}) {
  const meta = getLayoutMeta(template)
  const resolvedTitlePos = titlePosition || meta.defaultTitlePosition || "top"
  const isBottomTitle = resolvedTitlePos === "bottom"
  const activeDecor = getActiveDecor(template, showDecorText, decorText)
  const unit = width / 1080
  const lines = (poem.fullText || "").split("\n")

  if (EXPERIMENTAL_LAYOUT_IDS.includes(template)) {
    return (
      <ExperimentalLayout
        template={template}
        c={c}
        poem={poem}
        unit={unit}
        showTitle={showTitle}
        isBottomTitle={isBottomTitle}
        showAuthor={showAuthor}
        displayAuthor={displayAuthor}
        activeDecor={activeDecor}
      />
    )
  }

  // 1. GALLERY PLAQUE — museum matte frame + recessed artwork + placard (bottom title signature)
  if (template === "gallery") {
    const surface = c.surface || c.bg
    const plaque = (showTitle || showAuthor || activeDecor) ? (
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        gap: `${24 * unit}px`,
        padding: `${26 * unit}px ${32 * unit}px`,
        background: surface,
        border: `${1.5 * unit}px solid ${c.accent}55`,
        borderLeft: `${6 * unit}px solid ${c.accent}`,
        boxSizing: "border-box",
      }}>
        <div style={{ minWidth: 0, flex: 1 }}>
          {activeDecor && (
            <div style={{ fontFamily: MONO, fontSize: `${15 * unit}px`, letterSpacing: `${3.5 * unit}px`, textTransform: "uppercase", color: c.accent, marginBottom: showTitle ? `${10 * unit}px` : 0 }}>
              {activeDecor}
            </div>
          )}
          {showTitle && (
            <h1 style={{ fontFamily: GARAMOND, fontSize: `${56 * unit}px`, fontWeight: 700, color: c.text, lineHeight: 1.08, margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {poem.title}
            </h1>
          )}
        </div>
        {showAuthor && (
          <div style={{ fontFamily: SANS, fontSize: `${21 * unit}px`, color: c.accent, fontWeight: 500, whiteSpace: "nowrap", flexShrink: 0 }}>
            — {displayAuthor}
          </div>
        )}
      </div>
    ) : null

    return (
      <div data-layout={template} style={{ width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: `${28 * unit}px`, color: c.text }}>
        {!isBottomTitle && plaque}
        <div style={{
          background: surface,
          padding: `${72 * unit}px ${64 * unit}px`,
          border: `${1.5 * unit}px solid ${c.accent}44`,
          boxShadow: `inset 0 0 0 ${14 * unit}px ${c.bg}, inset 0 0 0 ${16 * unit}px ${c.accent}33`,
          position: "relative",
          boxSizing: "border-box",
          fontFamily: GARAMOND,
          fontSize: `${44 * unit}px`,
          lineHeight: 1.75,
          fontStyle: "italic",
          color: c.text,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          textAlign: "left",
        }}>
          {poem.fullText}
        </div>
        {isBottomTitle && plaque}
      </div>
    )
  }

  // 2. CINEMA FRAME — widescreen 35mm letterbox bars, viewfinder marks & subtitle credits (bottom title signature)
  if (template === "cinema") {
    const screenBg = c.surface || c.bg
    const titleBlock = (showTitle || showAuthor) ? (
      <div style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        padding: `${24 * unit}px ${32 * unit}px`,
        gap: `${10 * unit}px`,
      }}>
        {showTitle && (
          <h1 style={{ fontFamily: SERIF, fontSize: `${54 * unit}px`, fontWeight: 600, fontStyle: "italic", color: c.accent, letterSpacing: `${1.5 * unit}px`, lineHeight: 1.15, margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {poem.title}
          </h1>
        )}
        {showAuthor && (
          <div style={{ fontFamily: MONO, fontSize: `${20 * unit}px`, letterSpacing: `${2 * unit}px`, color: c.text, opacity: 0.78 }}>
            — {displayAuthor}
          </div>
        )}
      </div>
    ) : null

    const topMetaBar = (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: `${16 * unit}px ${28 * unit}px`, fontFamily: MONO, fontSize: `${16 * unit}px`, letterSpacing: `${3 * unit}px`, color: c.text, opacity: 0.72, borderBottom: `${1 * unit}px solid ${c.accent}35` }}>
        <span>{activeDecor || "● REC"}</span>
        <span>2.39:1</span>
      </div>
    )

    return (
      <div data-layout={template} style={{ width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", background: c.bg, color: c.text, border: `${1.5 * unit}px solid ${c.accent}30` }}>
        {activeDecor && topMetaBar}
        {!isBottomTitle && titleBlock}
        <div style={{
          position: "relative",
          background: screenBg,
          padding: `${78 * unit}px ${62 * unit}px`,
          borderTop: `${2 * unit}px solid ${c.accent}55`,
          borderBottom: `${2 * unit}px solid ${c.accent}55`,
          textAlign: "center",
          boxSizing: "border-box",
          fontFamily: SERIF,
          fontSize: `${37 * unit}px`,
          lineHeight: 1.9,
          color: c.text,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}>
          {/* Viewfinder corner brackets */}
          <span aria-hidden="true" style={{ position: "absolute", top: `${18 * unit}px`, left: `${18 * unit}px`, width: `${26 * unit}px`, height: `${26 * unit}px`, borderTop: `${2 * unit}px solid ${c.accent}88`, borderLeft: `${2 * unit}px solid ${c.accent}88` }} />
          <span aria-hidden="true" style={{ position: "absolute", top: `${18 * unit}px`, right: `${18 * unit}px`, width: `${26 * unit}px`, height: `${26 * unit}px`, borderTop: `${2 * unit}px solid ${c.accent}88`, borderRight: `${2 * unit}px solid ${c.accent}88` }} />
          <span aria-hidden="true" style={{ position: "absolute", bottom: `${18 * unit}px`, left: `${18 * unit}px`, width: `${26 * unit}px`, height: `${26 * unit}px`, borderBottom: `${2 * unit}px solid ${c.accent}88`, borderLeft: `${2 * unit}px solid ${c.accent}88` }} />
          <span aria-hidden="true" style={{ position: "absolute", bottom: `${18 * unit}px`, right: `${18 * unit}px`, width: `${26 * unit}px`, height: `${26 * unit}px`, borderBottom: `${2 * unit}px solid ${c.accent}88`, borderRight: `${2 * unit}px solid ${c.accent}88` }} />
          {poem.fullText}
        </div>
        {isBottomTitle && titleBlock}
      </div>
    )
  }

  // 3. INSTANT FRAME (Polaroid) — dark exposure window + iconic thick tactile card chin (bottom title signature)
  if (template === "polaroid") {
    const cardBg = c.surface || "#ffffff"
    const frameBg = c.frame || "#1b1d24"
    const frameText = c.frameText || "#f2eee6"
    const chin = (showTitle || showAuthor || activeDecor) ? (
      <div style={{
        padding: `${32 * unit}px ${10 * unit}px ${10 * unit}px`,
        display: "flex",
        flexDirection: "column",
        gap: `${10 * unit}px`,
        textAlign: "left",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: `${16 * unit}px`, flexWrap: "wrap" }}>
          {showTitle && (
            <h1 style={{ fontFamily: SERIF, fontSize: `${50 * unit}px`, fontWeight: 700, fontStyle: "italic", color: c.text, lineHeight: 1.15, margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
              {poem.title}
            </h1>
          )}
          {showAuthor && (
            <div style={{ fontFamily: MONO, fontSize: `${20 * unit}px`, color: c.accent }}>
              — {displayAuthor}
            </div>
          )}
        </div>
        {activeDecor && (
          <div style={{ fontFamily: MONO, fontSize: `${15 * unit}px`, letterSpacing: `${3 * unit}px`, textTransform: "uppercase", color: c.accent, opacity: 0.85 }}>
            {activeDecor}
          </div>
        )}
      </div>
    ) : null

    return (
      <div data-layout={template} style={{
        width: "100%",
        boxSizing: "border-box",
        background: cardBg,
        padding: `${34 * unit}px ${34 * unit}px ${52 * unit}px`,
        boxShadow: `0 ${22 * unit}px ${54 * unit}px rgba(0,0,0,0.18)`,
        borderRadius: `${6 * unit}px`,
        color: c.text,
      }}>
        {!isBottomTitle && chin && <div style={{ marginBottom: `${24 * unit}px` }}>{chin}</div>}
        <div style={{
          background: frameBg,
          color: frameText,
          padding: `${64 * unit}px ${52 * unit}px`,
          borderRadius: `${2 * unit}px`,
          boxSizing: "border-box",
          fontFamily: SERIF,
          fontSize: `${36 * unit}px`,
          lineHeight: 1.85,
          fontStyle: "italic",
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
        }}>
          {poem.fullText}
        </div>
        {isBottomTitle && chin}
      </div>
    )
  }

  // 4. POETIC RECEIPT — archival ticket stub / thermal poetry print with notches & barcode (bottom title signature)
  if (template === "receipt") {
    const paperBg = c.surface || "#fbf9f4"
    const notchSize = 26 * unit
    const barcodeWidths = [4, 2, 6, 2, 3, 5, 2, 2, 6, 3, 2, 4, 5, 2, 3, 6, 2, 4, 2, 5, 3, 2, 6, 2, 4]

    const titleSection = (showTitle || showAuthor) ? (
      <div style={{ padding: `${28 * unit}px 0`, borderTop: isBottomTitle ? `${2 * unit}px dashed ${c.accent}66` : "none", borderBottom: !isBottomTitle ? `${2 * unit}px dashed ${c.accent}66` : "none", textAlign: "left" }}>
        {showTitle && (
          <h1 style={{ fontFamily: MONO, fontSize: `${44 * unit}px`, fontWeight: 600, textTransform: "uppercase", letterSpacing: `${1.5 * unit}px`, color: c.text, lineHeight: 1.2, margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {poem.title}
          </h1>
        )}
        {showAuthor && (
          <div style={{ fontFamily: MONO, fontSize: `${21 * unit}px`, color: c.accent, marginTop: showTitle ? `${12 * unit}px` : 0 }}>
            — {displayAuthor}
          </div>
        )}
      </div>
    ) : null

    return (
      <div data-layout={template} style={{
        position: "relative",
        width: "100%",
        boxSizing: "border-box",
        background: paperBg,
        color: c.text,
        padding: `${46 * unit}px ${52 * unit}px`,
        boxShadow: `0 ${18 * unit}px ${42 * unit}px rgba(0,0,0,0.14)`,
        borderTop: `${6 * unit}px solid ${c.text}`,
        borderBottom: `${6 * unit}px solid ${c.text}`,
      }}>
        {/* Side ticket notches */}
        <span aria-hidden="true" style={{ position: "absolute", left: `-${notchSize / 2}px`, top: "50%", transform: "translateY(-50%)", width: `${notchSize}px`, height: `${notchSize}px`, borderRadius: "50%", background: c.bg }} />
        <span aria-hidden="true" style={{ position: "absolute", right: `-${notchSize / 2}px`, top: "50%", transform: "translateY(-50%)", width: `${notchSize}px`, height: `${notchSize}px`, borderRadius: "50%", background: c.bg }} />

        {activeDecor && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO, fontSize: `${17 * unit}px`, letterSpacing: `${2.5 * unit}px`, textTransform: "uppercase", color: c.accent, paddingBottom: `${22 * unit}px`, borderBottom: `${2 * unit}px dashed ${c.accent}66` }}>
            <span>{activeDecor}</span>
            <span>{String(lines.length).padStart(2, "0")} LN</span>
          </div>
        )}

        {!isBottomTitle && titleSection}

        <div style={{ padding: `${42 * unit}px 0`, fontFamily: MONO, fontSize: `${31 * unit}px`, lineHeight: 1.9, color: c.text, whiteSpace: "pre-wrap", overflowWrap: "anywhere", textAlign: "left" }}>
          {poem.fullText}
        </div>

        {isBottomTitle && titleSection}

        {/* Minimalist receipt barcode footer */}
        <div aria-hidden="true" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: `${4 * unit}px`, marginTop: `${22 * unit}px`, height: `${38 * unit}px`, opacity: 0.72 }}>
          {barcodeWidths.map((w, idx) => (
            <span key={idx} style={{ width: `${w * unit * 1.4}px`, height: "100%", background: c.text, display: "block" }} />
          ))}
        </div>
      </div>
    )
  }

  // 5. SWISS GRID — asymmetric modernist poster with vertical accent column & crisp grotesque hierarchy
  if (template === "swiss") {
    const titleBlock = showTitle ? (
      <div style={{
        paddingBottom: !isBottomTitle ? `${34 * unit}px` : 0,
        paddingTop: isBottomTitle ? `${34 * unit}px` : 0,
        borderBottom: !isBottomTitle ? `${4 * unit}px solid ${c.text}` : "none",
        borderTop: isBottomTitle ? `${4 * unit}px solid ${c.text}` : "none",
        marginBottom: !isBottomTitle ? `${36 * unit}px` : 0,
        marginTop: isBottomTitle ? `${36 * unit}px` : 0,
      }}>
        <h1 style={{ fontFamily: DISPLAY, fontSize: `${72 * unit}px`, fontWeight: 800, letterSpacing: `${-2 * unit}px`, lineHeight: 1.02, color: c.text, margin: 0, textTransform: "uppercase", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {poem.title}
        </h1>
      </div>
    ) : null

    return (
      <div data-layout={template} style={{
        width: "100%",
        boxSizing: "border-box",
        display: "grid",
        gridTemplateColumns: `${118 * unit}px 1fr`,
        gap: `${34 * unit}px`,
        color: c.text,
        textAlign: "left",
        padding: `${20 * unit}px 0`,
      }}>
        {/* Left Swiss structural spine */}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", borderRight: `${2 * unit}px solid ${c.text}33`, paddingRight: `${24 * unit}px` }}>
          <div>
            <div style={{ width: `${64 * unit}px`, height: `${64 * unit}px`, borderRadius: "50%", background: c.accent, marginBottom: `${22 * unit}px` }} />
            <div style={{ fontFamily: DISPLAY, fontSize: `${44 * unit}px`, fontWeight: 800, color: c.accent, lineHeight: 1 }}>
              {String(lines.length).padStart(2, "0")}
            </div>
            <div style={{ fontFamily: MONO, fontSize: `${14 * unit}px`, letterSpacing: `${2 * unit}px`, textTransform: "uppercase", color: c.text, opacity: 0.65, marginTop: `${6 * unit}px` }}>
              LINES
            </div>
          </div>
          {activeDecor && (
            <div style={{
              fontFamily: MONO,
              fontSize: `${15 * unit}px`,
              letterSpacing: `${3 * unit}px`,
              textTransform: "uppercase",
              color: c.text,
              opacity: 0.75,
              writingMode: "vertical-rl",
              transform: "rotate(180deg)",
              alignSelf: "flex-start",
              marginTop: `${36 * unit}px`,
            }}>
              {activeDecor}
            </div>
          )}
        </div>

        {/* Main reading column */}
        <div style={{ minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {!isBottomTitle && titleBlock}
          <div style={{ fontFamily: SANS, fontSize: `${34 * unit}px`, fontWeight: 400, lineHeight: 1.8, color: c.text, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {poem.fullText}
          </div>
          {showAuthor && (
            <div style={{ marginTop: `${36 * unit}px`, display: "flex", alignItems: "center", gap: `${14 * unit}px`, fontFamily: MONO, fontSize: `${21 * unit}px`, fontWeight: 500, color: c.accent }}>
              <span aria-hidden="true" style={{ width: `${32 * unit}px`, height: `${3 * unit}px`, background: c.accent, display: "inline-block" }} />
              <span>— {displayAuthor}</span>
            </div>
          )}
          {isBottomTitle && titleBlock}
        </div>
      </div>
    )
  }

  // 6. BROADSIDE PRESS — vintage newspaper masthead + ornamental double rules + editorial drop cap
  if (template === "broadside") {
    const [firstChar, restText] = splitFirstChar(poem.fullText)
    const headline = showTitle ? (
      <div style={{
        padding: `${26 * unit}px 0`,
        borderBottom: !isBottomTitle ? `${1.5 * unit}px solid ${c.text}` : "none",
        borderTop: isBottomTitle ? `${1.5 * unit}px solid ${c.text}` : "none",
        marginBottom: !isBottomTitle ? `${34 * unit}px` : 0,
        marginTop: isBottomTitle ? `${34 * unit}px` : 0,
        textAlign: "center",
      }}>
        <h1 style={{ fontFamily: GARAMOND, fontSize: `${74 * unit}px`, fontWeight: 700, color: c.text, lineHeight: 1.05, margin: 0, letterSpacing: `${-1 * unit}px`, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {poem.title}
        </h1>
      </div>
    ) : null

    return (
      <div data-layout={template} style={{
        width: "100%",
        boxSizing: "border-box",
        color: c.text,
        borderTop: `${6 * unit}px double ${c.text}`,
        borderBottom: `${6 * unit}px double ${c.text}`,
        padding: `${26 * unit}px ${18 * unit}px`,
        textAlign: "left",
      }}>
        {activeDecor && (
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: MONO,
            fontSize: `${16 * unit}px`,
            letterSpacing: `${3 * unit}px`,
            textTransform: "uppercase",
            color: c.accent,
            paddingBottom: `${18 * unit}px`,
            borderBottom: `${1.5 * unit}px solid ${c.text}66`,
            marginBottom: `${10 * unit}px`,
          }}>
            <span>{activeDecor}</span>
            <span>✦</span>
          </div>
        )}

        {!isBottomTitle && headline}

        <div style={{
          fontFamily: GARAMOND,
          fontSize: `${41 * unit}px`,
          lineHeight: 1.72,
          color: c.text,
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          padding: `${12 * unit}px ${10 * unit}px`,
        }}>
          {firstChar && (
            <span style={{
              float: "left",
              fontFamily: SERIF,
              fontSize: `${124 * unit}px`,
              fontWeight: 700,
              lineHeight: 0.78,
              color: c.accent,
              paddingRight: `${16 * unit}px`,
              paddingTop: `${10 * unit}px`,
            }}>{firstChar}</span>
          )}
          {restText}
        </div>
        <div style={{ clear: "both" }} />

        {showAuthor && (
          <div style={{
            marginTop: `${36 * unit}px`,
            paddingTop: `${18 * unit}px`,
            borderTop: `${1 * unit}px solid ${c.text}44`,
            display: "flex",
            justifyContent: "flex-end",
            fontFamily: SERIF,
            fontStyle: "italic",
            fontSize: `${25 * unit}px`,
            color: c.accent,
          }}>
            — {displayAuthor}
          </div>
        )}

        {isBottomTitle && headline}
      </div>
    )
  }

  // 7. SPLIT POSTER (Monolith) — dramatic two-tone color-blocked architectural split
  if (template === "monolith") {
    const panelBg = c.panel || c.accent
    const panelText = c.panelText || "#ffffff"
    const heroBand = (showTitle || activeDecor) ? (
      <div style={{
        background: panelBg,
        color: panelText,
        padding: `${52 * unit}px ${50 * unit}px`,
        textAlign: "left",
        boxSizing: "border-box",
      }}>
        {activeDecor && (
          <div style={{ fontFamily: MONO, fontSize: `${16 * unit}px`, letterSpacing: `${4 * unit}px`, textTransform: "uppercase", color: c.accent, marginBottom: showTitle ? `${18 * unit}px` : 0 }}>
            {activeDecor}
          </div>
        )}
        {showTitle && (
          <h1 style={{ fontFamily: DISPLAY, fontSize: `${68 * unit}px`, fontWeight: 800, color: panelText, lineHeight: 1.06, margin: 0, letterSpacing: `${-1.5 * unit}px`, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {poem.title}
          </h1>
        )}
      </div>
    ) : null

    return (
      <div data-layout={template} style={{
        width: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        border: `${2 * unit}px solid ${panelBg}`,
        overflow: "hidden",
        color: c.text,
      }}>
        {!isBottomTitle && heroBand}
        <div style={{ padding: `${58 * unit}px ${50 * unit}px`, textAlign: "left", boxSizing: "border-box" }}>
          <div style={{ fontFamily: SERIF, fontSize: `${37 * unit}px`, lineHeight: 1.85, color: c.text, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {poem.fullText}
          </div>
          {showAuthor && (
            <div style={{ marginTop: `${44 * unit}px`, fontFamily: MONO, fontSize: `${21 * unit}px`, fontWeight: 500, color: c.accent }}>
              — {displayAuthor}
            </div>
          )}
        </div>
        {isBottomTitle && heroBand}
      </div>
    )
  }

  // 8. DRAFT SHEET (Typewriter) — ruled archival index card with red margin line & monospace stamp
  if (template === "typewriter") {
    const ruleColor = c.rule || `${c.text}1f`
    const lineStep = 64 * unit
    const titleEl = showTitle ? (
      <h1 style={{
        fontFamily: MONO,
        fontSize: `${44 * unit}px`,
        fontWeight: 600,
        color: c.text,
        lineHeight: 1.25,
        margin: isBottomTitle ? `${36 * unit}px 0 0` : `0 0 ${36 * unit}px`,
        paddingBottom: `${12 * unit}px`,
        borderBottom: `${2 * unit}px solid ${c.accent}`,
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
      }}>
        {poem.title}
      </h1>
    ) : null

    return (
      <div data-layout={template} style={{
        position: "relative",
        width: "100%",
        boxSizing: "border-box",
        padding: `${52 * unit}px ${48 * unit}px ${52 * unit}px ${104 * unit}px`,
        color: c.text,
        textAlign: "left",
        border: `${2 * unit}px solid ${c.text}33`,
        backgroundImage: `repeating-linear-gradient(to bottom, transparent 0px, transparent ${lineStep - 1.5 * unit}px, ${ruleColor} ${lineStep - 1.5 * unit}px, ${ruleColor} ${lineStep}px)`,
      }}>
        {/* Red double margin rule */}
        <span aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: `${66 * unit}px`, width: `${6 * unit}px`, borderLeft: `${2 * unit}px solid ${c.accent}99`, borderRight: `${1.5 * unit}px solid ${c.accent}55` }} />

        {activeDecor && (
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: `${24 * unit}px` }}>
            <span style={{
              fontFamily: MONO,
              fontSize: `${16 * unit}px`,
              fontWeight: 600,
              letterSpacing: `${2.5 * unit}px`,
              textTransform: "uppercase",
              color: c.accent,
              border: `${2 * unit}px solid ${c.accent}`,
              padding: `${6 * unit}px ${14 * unit}px`,
              transform: "rotate(-1.5deg)",
              display: "inline-block",
            }}>
              {activeDecor}
            </span>
          </div>
        )}

        {!isBottomTitle && titleEl}

        <div style={{ fontFamily: MONO, fontSize: `${32 * unit}px`, lineHeight: 2.0, color: c.text, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {poem.fullText}
        </div>

        {showAuthor && (
          <div style={{ marginTop: `${44 * unit}px`, fontFamily: MONO, fontSize: `${22 * unit}px`, color: c.accent }}>
            — {displayAuthor}
          </div>
        )}

        {isBottomTitle && titleEl}
      </div>
    )
  }

  // 9. ZINE CUTOUT (Brutalist) — risograph hard-shadow poster + tilted sticker + numbered line gutter
  if (template === "brutalist") {
    const surface = c.surface || c.bg
    const badgeText = c.badgeText || "#ffffff"
    const titleBar = showTitle ? (
      <div style={{
        background: c.text,
        color: surface,
        padding: `${24 * unit}px ${30 * unit}px`,
        marginBottom: !isBottomTitle ? `${32 * unit}px` : 0,
        marginTop: isBottomTitle ? `${32 * unit}px` : 0,
      }}>
        <h1 style={{ fontFamily: DISPLAY, fontSize: `${58 * unit}px`, fontWeight: 800, color: surface, lineHeight: 1.08, margin: 0, letterSpacing: `${-1 * unit}px`, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
          {poem.title}
        </h1>
      </div>
    ) : null

    return (
      <div data-layout={template} style={{
        position: "relative",
        width: "100%",
        boxSizing: "border-box",
        background: surface,
        color: c.text,
        border: `${4 * unit}px solid ${c.text}`,
        boxShadow: `${14 * unit}px ${14 * unit}px 0 ${c.accent}`,
        padding: `${44 * unit}px ${42 * unit}px`,
        textAlign: "left",
      }}>
        {activeDecor && (
          <div style={{ marginBottom: `${24 * unit}px`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: `${12 * unit}px` }}>
            <span style={{
              background: c.accent,
              color: badgeText,
              fontFamily: MONO,
              fontSize: `${16 * unit}px`,
              fontWeight: 600,
              letterSpacing: `${2 * unit}px`,
              textTransform: "uppercase",
              padding: `${8 * unit}px ${16 * unit}px`,
              transform: "rotate(-1.5deg)",
              display: "inline-block",
              border: `${2 * unit}px solid ${c.text}`,
            }}>
              {activeDecor}
            </span>
            <span aria-hidden="true" style={{ fontFamily: MONO, fontSize: `${18 * unit}px`, fontWeight: 600 }}>★ ★ ★</span>
          </div>
        )}

        {!isBottomTitle && titleBar}

        <div style={{ display: "grid", gridTemplateColumns: `${52 * unit}px 1fr`, gap: `${18 * unit}px`, alignItems: "start" }}>
          <div aria-hidden="true" style={{ fontFamily: MONO, fontSize: `${20 * unit}px`, lineHeight: `${34 * 1.85 * unit}px`, color: c.accent, fontWeight: 600, opacity: 0.9, userSelect: "none" }}>
            {lines.map((_, idx) => (
              <div key={idx}>{String(idx + 1).padStart(2, "0")}</div>
            ))}
          </div>
          <div style={{ fontFamily: SANS, fontSize: `${34 * unit}px`, fontWeight: 500, lineHeight: 1.85, color: c.text, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
            {poem.fullText}
          </div>
        </div>

        {showAuthor && (
          <div style={{ marginTop: `${36 * unit}px`, paddingTop: `${18 * unit}px`, borderTop: `${3 * unit}px solid ${c.text}`, fontFamily: MONO, fontSize: `${22 * unit}px`, fontWeight: 600, color: c.text }}>
            — {displayAuthor}
          </div>
        )}

        {isBottomTitle && titleBar}
      </div>
    )
  }

  // 10-14. ORIGINAL 5 CREATIVE LAYOUTS — visually sharpened & supporting showTitle, titlePosition, showDecorText, decorText
  const botanical = template === "botanical"
  const editorial = template === "editorial"
  const tidal = template === "tidal"
  const solstice = template === "solstice"
  const leftAligned = botanical || editorial || tidal

  const classicTitleAndRule = showTitle ? (
    <>
      <h1 style={{
        color: c.text,
        fontSize: `${(editorial ? 78 : 60) * unit}px`,
        fontWeight: editorial ? 700 : 500,
        textTransform: editorial ? "uppercase" : "none",
        lineHeight: 1.2,
        margin: isBottomTitle ? `${40 * unit}px 0 ${24 * unit}px` : `0 0 ${36 * unit}px`,
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
      }}>
        {poem.title}
      </h1>
      {!isBottomTitle && (
        <div style={{ width: editorial ? "100%" : `${80 * unit}px`, height: `${2 * unit}px`, background: c.accent, margin: leftAligned ? `0 0 ${40 * unit}px` : `0 auto ${40 * unit}px` }} />
      )}
    </>
  ) : null

  return (
    <div
      data-layout={template}
      style={{
        position: "relative",
        width: "100%",
        boxSizing: "border-box",
        padding: `${70 * unit}px ${44 * unit}px`,
        color: c.text,
        fontFamily: SERIF,
        textAlign: leftAligned ? "left" : "center",
        border: editorial || tidal ? "none" : `${2 * unit}px solid ${c.accent}`,
        borderRadius: solstice ? `${260 * unit}px ${260 * unit}px 0 0` : 0,
        boxShadow: solstice ? `inset 0 0 0 ${10 * unit}px ${c.bg}, inset 0 0 0 ${11.5 * unit}px ${c.accent}55` : "none",
      }}
    >
      {editorial ? (
        <div aria-hidden="true" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderTop: `${6 * unit}px solid ${c.accent}`, paddingTop: `${24 * unit}px`, marginBottom: `${24 * unit}px` }}>
          <div style={{ fontSize: `${112 * unit}px`, lineHeight: 0.72, color: c.accent }}>“</div>
          <div style={{ fontFamily: MONO, fontSize: `${16 * unit}px`, letterSpacing: `${3 * unit}px`, color: c.accent, opacity: 0.8 }}>
            VOL. I · {String(lines.length).padStart(2, "0")}L
          </div>
        </div>
      ) : (
        <svg data-artwork={template} aria-hidden="true" viewBox="-12 -24 264 144" style={{ display: "block", width: `${280 * unit}px`, height: `${116 * unit}px`, margin: botanical ? `0 0 ${36 * unit}px auto` : `0 auto ${36 * unit}px`, color: c.accent }} fill="none" stroke="currentColor" strokeWidth="1.2">
          {botanical ? <>
            <path d="M25 91Q112 68 210 24" />
            {[0.15, 0.32, 0.49, 0.66, 0.83].map(t => <g key={t} transform={`translate(${25 + 174 * t + 11 * t * t} ${91 - 46 * t - 21 * t * t}) rotate(-18)`}>
              <path d="M0 0Q-4-29 18-37Q28-12 0 0Z" fill="currentColor" fillOpacity=".12" />
              <path d="M0 0Q17 23 36 13Q28-5 0 0Z" fill="currentColor" fillOpacity=".08" />
              <path d="M0 0L16-31M0 0L30 12" opacity=".4" strokeWidth=".6" />
            </g>)}
          </> : solstice ? <>
            <path d="M70 82V55a50 50 0 0 1 100 0v27M82 82V55a38 38 0 0 1 76 0v27M94 82V55a26 26 0 0 1 52 0v27" />
            <path d="M45 82h150M120-12v-8M51 6l-8-8M189 6l8-8M40 43h-12M200 43h12" />
          </> : tidal ? <>
            {[20, 38, 56, 74].map(y => <path key={y} d={`M8 ${y}Q62 ${y - 27} 120 ${y}T232 ${y}`} opacity={1 - y / 110} />)}
            <circle cx="185" cy="-2" r="12" fill="currentColor" fillOpacity=".12" />
          </> : <>
            <ellipse cx="120" cy="50" rx="100" ry="29" transform="rotate(-15 120 50)" opacity=".5" />
            <path d="M135 16A35 35 0 1 0 143 77A31 31 0 0 1 135 16Z" fill="currentColor" fillOpacity=".15" />
            <path d="M32 17v12m-6-6h12M203 65v18m-9-9h18M180 11v8m-4-4h8" />
            <circle cx="58" cy="76" r="2" fill="currentColor" />
          </>}
        </svg>
      )}

      {activeDecor && (
        <div style={{ fontFamily: SANS, textTransform: "uppercase", letterSpacing: `${5 * unit}px`, fontSize: `${18 * unit}px`, color: c.accent, marginBottom: `${28 * unit}px` }}>
          {activeDecor}
        </div>
      )}

      {!isBottomTitle && classicTitleAndRule}

      <div style={{ fontSize: `${36 * unit}px`, lineHeight: 1.85, fontStyle: "italic", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
        {poem.fullText}
      </div>

      {isBottomTitle && showTitle && (
        <div style={{ width: editorial ? "100%" : `${80 * unit}px`, height: `${2 * unit}px`, background: c.accent, margin: leftAligned ? `${40 * unit}px 0 0` : `${40 * unit}px auto 0` }} />
      )}
      {isBottomTitle && classicTitleAndRule}

      {showAuthor && (
        <div style={{ marginTop: isBottomTitle && showTitle ? `${16 * unit}px` : `${48 * unit}px`, fontFamily: SANS, fontSize: `${24 * unit}px`, color: c.accent }}>
          — {displayAuthor}
        </div>
      )}
    </div>
  )
}

export function CreativeLayoutPreview({
  template,
  colors,
  poem,
  showAuthor = true,
  displayAuthor,
  showTitle = true,
  titlePosition,
  showDecorText = true,
  decorText,
}) {
  return (
    <div style={{ height: 200, overflow: "hidden", background: colors.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 280, transform: "scale(0.68)", flexShrink: 0 }}>
        <CreativeLayout
          template={template}
          colors={colors}
          poem={{ ...poem, fullText: poem.fullText.split("\n").slice(0, 2).join("\n") }}
          width={280}
          showAuthor={showAuthor}
          displayAuthor={displayAuthor}
          showTitle={showTitle}
          titlePosition={titlePosition}
          showDecorText={showDecorText}
          decorText={decorText}
        />
      </div>
    </div>
  )
}
