// Structurally different layouts: each one changes how the poem itself is set
// (message bubbles, code lines, cut-out words, a staircase, one run-on block,
// one giant line), not just the frame around a title + text column.
// Inline styles are deliberate: html-to-image only captures inline/computed styles.

const SERIF = "'Playfair Display', Georgia, serif"
const GARAMOND = "'Cormorant Garamond', 'Playfair Display', Georgia, serif"
const SANS = "'Inter', system-ui, sans-serif"
const DISPLAY = "'Syne', 'Inter', sans-serif"
const MONO = "'IBM Plex Mono', 'Courier New', ui-monospace, monospace"
const HEAVY = "'Arial Black', 'Syne', Impact, sans-serif"

export const EXPERIMENTAL_LAYOUT_IDS = ["thread", "terminal", "ransom", "cascade", "runon", "spotlight"]

/** Small deterministic hash so collage styling is stable between renders and exports. */
export function hashString(value) {
  let h = 2166136261
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Stanzas become bubbles; a poem without blank lines gets one bubble per line. */
export function toBubbles(text) {
  const stanzas = (text || "").split(/\n\s*\n/).map(s => s.replace(/^\n+|\n+$/g, "")).filter(s => s.trim())
  if (stanzas.length > 1) return stanzas
  return (text || "").split("\n").filter(line => line.trim())
}

export function splitSpotlight(text) {
  const lines = (text || "").split("\n")
  const index = lines.findIndex(line => line.trim())
  if (index === -1) return { featured: "", rest: "" }
  return {
    featured: lines[index].trim(),
    rest: lines.slice(index + 1).join("\n").replace(/^\n+/, ""),
  }
}

function slugify(value) {
  return (value || "untitled").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "untitled"
}

function Author({ displayAuthor, style }) {
  return <span style={style}>— {displayAuthor}</span>
}

function Thread({ c, poem, unit, showTitle, isBottomTitle, showAuthor, displayAuthor, activeDecor }) {
  const bubbles = toBubbles(poem.fullText)
  const initial = Array.from((poem.title || displayAuthor || "V").trim())[0]?.toUpperCase() || "V"

  return (
    <div data-layout="thread" style={{ width: "100%", boxSizing: "border-box", color: c.text, fontFamily: SANS }}>
      {showTitle && !isBottomTitle && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: `${12 * unit}px`, paddingBottom: `${28 * unit}px`, marginBottom: `${28 * unit}px`, borderBottom: `${1.5 * unit}px solid ${c.text}1f` }}>
          <div aria-hidden="true" style={{ width: `${96 * unit}px`, height: `${96 * unit}px`, borderRadius: "50%", background: c.accent, color: c.bubbleText, display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${42 * unit}px`, fontWeight: 600 }}>
            {initial}
          </div>
          <h1 style={{ fontFamily: SANS, fontSize: `${34 * unit}px`, fontWeight: 600, margin: 0, color: c.text, textAlign: "center", overflowWrap: "anywhere" }}>{poem.title}</h1>
        </div>
      )}

      {activeDecor && (
        <div style={{ textAlign: "center", fontSize: `${19 * unit}px`, opacity: 0.55, marginBottom: `${22 * unit}px`, letterSpacing: `${0.5 * unit}px` }}>
          {activeDecor}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: `${12 * unit}px` }}>
        {bubbles.map((text, i) => {
          const outgoing = i % 2 === 0
          return (
            <div key={i} style={{ display: "flex", justifyContent: outgoing ? "flex-end" : "flex-start" }}>
              <div style={{
                maxWidth: "80%",
                padding: `${20 * unit}px ${28 * unit}px`,
                borderRadius: `${38 * unit}px`,
                [outgoing ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: `${10 * unit}px`,
                background: outgoing ? c.accent : c.surface,
                color: outgoing ? c.bubbleText : c.text,
                fontSize: `${32 * unit}px`,
                lineHeight: 1.4,
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                textAlign: "left",
              }}>
                {text}
              </div>
            </div>
          )
        })}
      </div>

      {showAuthor && (
        <div style={{ textAlign: bubbles.length % 2 === 1 ? "right" : "left", marginTop: `${12 * unit}px`, fontSize: `${20 * unit}px`, opacity: 0.6 }}>
          <Author displayAuthor={displayAuthor} />
        </div>
      )}

      {showTitle && isBottomTitle && (
        <div style={{ display: "flex", alignItems: "center", gap: `${16 * unit}px`, marginTop: `${36 * unit}px`, padding: `${14 * unit}px ${14 * unit}px ${14 * unit}px ${30 * unit}px`, borderRadius: `${48 * unit}px`, border: `${2 * unit}px solid ${c.text}26` }}>
          <h1 style={{ flex: 1, minWidth: 0, fontFamily: SANS, fontSize: `${30 * unit}px`, fontWeight: 500, margin: 0, color: c.text, overflowWrap: "anywhere" }}>{poem.title}</h1>
          <div aria-hidden="true" style={{ width: `${60 * unit}px`, height: `${60 * unit}px`, flexShrink: 0, borderRadius: "50%", background: c.accent, color: c.bubbleText, display: "flex", alignItems: "center", justifyContent: "center", fontSize: `${32 * unit}px`, fontWeight: 700 }}>↑</div>
        </div>
      )}
    </div>
  )
}

function Terminal({ c, poem, unit, showTitle, isBottomTitle, showAuthor, displayAuthor, activeDecor }) {
  const lines = (poem.fullText || "").split("\n")
  const fileName = showTitle ? `${slugify(poem.title)}.poem` : "untitled.poem"
  const row = { display: "grid", gridTemplateColumns: `${84 * unit}px 1fr`, alignItems: "baseline" }
  const gutter = { fontFamily: MONO, fontSize: `${20 * unit}px`, opacity: 0.35, textAlign: "right", paddingRight: `${26 * unit}px`, userSelect: "none" }
  const titleRow = showTitle ? (
    <div style={{ ...row, margin: isBottomTitle ? `${18 * unit}px 0 0` : `0 0 ${18 * unit}px` }}>
      <span style={gutter} aria-hidden="true">#</span>
      <div style={{ display: "flex", gap: `${14 * unit}px`, alignItems: "baseline", color: c.comment, fontStyle: "italic" }}>
        <span aria-hidden="true" style={{ fontFamily: MONO, fontSize: `${30 * unit}px` }}>{"//"}</span>
        <h1 style={{ fontFamily: MONO, fontSize: `${30 * unit}px`, fontWeight: 600, margin: 0, color: c.comment, fontStyle: "italic", overflowWrap: "anywhere" }}>{poem.title}</h1>
      </div>
    </div>
  ) : null

  return (
    <div data-layout="terminal" style={{ width: "100%", boxSizing: "border-box", borderRadius: `${22 * unit}px`, overflow: "hidden", background: c.surface, border: `${1.5 * unit}px solid ${c.text}22`, boxShadow: `0 ${30 * unit}px ${80 * unit}px rgba(0,0,0,0.35)`, color: c.text, textAlign: "left" }}>
      <div style={{ display: "flex", alignItems: "center", gap: `${12 * unit}px`, padding: `${20 * unit}px ${26 * unit}px`, background: c.bar }}>
        {["#ff5f57", "#febc2e", "#28c840"].map(dot => (
          <span key={dot} aria-hidden="true" style={{ width: `${18 * unit}px`, height: `${18 * unit}px`, borderRadius: "50%", background: dot, display: "inline-block" }} />
        ))}
        <span style={{ flex: 1, textAlign: "center", fontFamily: MONO, fontSize: `${20 * unit}px`, opacity: 0.7, marginRight: `${66 * unit}px` }}>{fileName}</span>
      </div>

      <div style={{ padding: `${30 * unit}px ${34 * unit}px ${30 * unit}px 0` }}>
        {!isBottomTitle && titleRow}
        {lines.map((line, i) => {
          const match = line.match(/^(\s*)(\S+)(.*)$/)
          return (
            <div key={i} style={row}>
              <span style={gutter} aria-hidden="true">{i + 1}</span>
              <div style={{ fontFamily: MONO, fontSize: `${30 * unit}px`, lineHeight: 1.65, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                {match ? (
                  <>{match[1]}<span style={{ color: c.accent, fontWeight: 600 }}>{match[2]}</span>{match[3]}</>
                ) : (line || " ")}
              </div>
            </div>
          )
        })}
        {showAuthor && (
          <div style={{ ...row, marginTop: `${18 * unit}px` }}>
            <span style={gutter} aria-hidden="true">~</span>
            <div style={{ fontFamily: MONO, fontSize: `${24 * unit}px`, color: c.accent2 }}>
              <Author displayAuthor={displayAuthor} />
            </div>
          </div>
        )}
        {isBottomTitle && titleRow}
      </div>

      {activeDecor && (
        <div style={{ display: "flex", justifyContent: "space-between", gap: `${20 * unit}px`, padding: `${10 * unit}px ${26 * unit}px`, background: c.accent, color: c.bar, fontFamily: MONO, fontSize: `${18 * unit}px`, fontWeight: 500 }}>
          <span style={{ overflowWrap: "anywhere" }}>{activeDecor}</span>
          <span style={{ whiteSpace: "nowrap" }}>Ln {lines.length}, Col 1</span>
        </div>
      )}
    </div>
  )
}

const RANSOM_FONTS = [SERIF, SANS, DISPLAY, MONO, GARAMOND, HEAVY]

function Cutout({ word, seed, c, unit, size }) {
  const h = hashString(`${word}:${seed}`)
  const [bg, fg] = c.scraps[h % c.scraps.length]
  return (
    <span style={{
      display: "inline-block",
      padding: `${4 * unit}px ${10 * unit}px`,
      margin: `${5 * unit}px ${3 * unit}px`,
      fontFamily: RANSOM_FONTS[(h >>> 3) % RANSOM_FONTS.length],
      fontSize: `${size + ((h >>> 6) % 3) * 6 * unit}px`,
      fontWeight: (h >>> 9) % 2 ? 700 : 400,
      fontStyle: (h >>> 11) % 4 === 0 ? "italic" : "normal",
      textTransform: (h >>> 13) % 5 === 0 ? "uppercase" : "none",
      transform: `rotate(${(((h >>> 15) % 7) - 3) * 0.9}deg)`,
      background: bg,
      color: fg,
      lineHeight: 1.15,
      boxShadow: `${2 * unit}px ${3 * unit}px 0 rgba(0,0,0,0.18)`,
    }}>
      {word}
    </span>
  )
}

function CutoutLine({ text, seed, c, unit, size }) {
  const words = text.split(/\s+/).filter(Boolean)
  return words.map((word, i) => (
    <span key={i}>
      {i > 0 && " "}
      <Cutout word={word} seed={`${seed}-${i}`} c={c} unit={unit} size={size} />
    </span>
  ))
}

function Ransom({ c, poem, unit, showTitle, isBottomTitle, showAuthor, displayAuthor, activeDecor }) {
  const lines = (poem.fullText || "").split("\n")
  const title = showTitle ? (
    <h1 style={{ margin: isBottomTitle ? `${36 * unit}px 0 0` : `0 0 ${36 * unit}px`, textAlign: "center", fontWeight: 400, color: c.text, lineHeight: 1.2 }}>
      <CutoutLine text={poem.title || ""} seed="title" c={c} unit={unit} size={58 * unit} />
    </h1>
  ) : null

  return (
    <div data-layout="ransom" style={{ width: "100%", boxSizing: "border-box", color: c.text }}>
      {activeDecor && (
        <div style={{ textAlign: "center", marginBottom: `${30 * unit}px` }}>
          <span style={{ display: "inline-block", padding: `${8 * unit}px ${26 * unit}px`, background: c.tape, color: c.text, fontFamily: MONO, fontSize: `${18 * unit}px`, letterSpacing: `${4 * unit}px`, textTransform: "uppercase", transform: "rotate(-2deg)" }}>
            {activeDecor}
          </span>
        </div>
      )}
      {!isBottomTitle && title}
      <div style={{ textAlign: "center" }}>
        {lines.map((line, i) => (
          line.trim()
            ? <div key={i} style={{ marginBottom: `${4 * unit}px` }}><CutoutLine text={line} seed={`l${i}`} c={c} unit={unit} size={32 * unit} /></div>
            : <div key={i} aria-hidden="true" style={{ height: `${26 * unit}px` }} />
        ))}
      </div>
      {isBottomTitle && title}
      {showAuthor && (
        <div style={{ textAlign: "right", marginTop: `${30 * unit}px` }}>
          <Author displayAuthor={displayAuthor} style={{ display: "inline-block", padding: `${6 * unit}px ${16 * unit}px`, background: c.text, color: c.bg, fontFamily: MONO, fontSize: `${22 * unit}px`, transform: "rotate(1.5deg)" }} />
        </div>
      )}
    </div>
  )
}

function Cascade({ c, poem, unit, showTitle, isBottomTitle, showAuthor, displayAuthor, activeDecor }) {
  const lines = (poem.fullText || "").split("\n")
  // Each stanza starts at the top step; within a stanza lines step right, wrapping every six.
  const steps = []
  lines.reduce((step, line) => {
    steps.push(step)
    return line.trim() ? step + 1 : 0
  }, 0)
  const title = showTitle ? (
    <h1 style={{ fontFamily: DISPLAY, fontSize: `${88 * unit}px`, fontWeight: 800, lineHeight: 0.95, letterSpacing: `${-2 * unit}px`, margin: isBottomTitle ? `${48 * unit}px 0 0` : `0 0 ${48 * unit}px`, textAlign: isBottomTitle ? "right" : "left", color: c.text, overflowWrap: "anywhere" }}>
      {poem.title}
    </h1>
  ) : null

  return (
    <div data-layout="cascade" style={{ width: "100%", boxSizing: "border-box", color: c.text, textAlign: "left" }}>
      {activeDecor && (
        <div style={{ fontFamily: MONO, fontSize: `${16 * unit}px`, letterSpacing: `${4 * unit}px`, textTransform: "uppercase", color: c.accent, textAlign: isBottomTitle ? "left" : "right", marginBottom: `${24 * unit}px` }}>
          {activeDecor}
        </div>
      )}
      {!isBottomTitle && title}
      <div>
        {lines.map((line, i) => {
          if (!line.trim()) {
            return <div key={i} aria-hidden="true" style={{ height: `${28 * unit}px` }} />
          }
          const indent = (steps[i] % 6) * 64 * unit
          return (
            <div key={i} style={{ display: "flex", alignItems: "baseline", gap: `${18 * unit}px`, paddingLeft: `${indent}px`, fontFamily: GARAMOND, fontSize: `${40 * unit}px`, lineHeight: 1.5 }}>
              <span aria-hidden="true" style={{ width: `${12 * unit}px`, height: `${12 * unit}px`, background: c.accent, flexShrink: 0, display: "inline-block", transform: "translateY(-15%)" }} />
              <span style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{line}</span>
            </div>
          )
        })}
      </div>
      {isBottomTitle && title}
      {showAuthor && (
        <div style={{ marginTop: `${36 * unit}px`, textAlign: "right", fontFamily: MONO, fontSize: `${22 * unit}px`, color: c.accent }}>
          <Author displayAuthor={displayAuthor} />
        </div>
      )}
    </div>
  )
}

function RunOn({ c, poem, unit, showTitle, isBottomTitle, showAuthor, displayAuthor, activeDecor }) {
  const lines = (poem.fullText || "").split("\n")
  const parts = []
  lines.forEach((line, i) => {
    const text = line.trim()
    if (!text) {
      if (parts.length && parts[parts.length - 1].type !== "break") parts.push({ type: "break", stanza: true })
      return
    }
    if (parts.length && parts[parts.length - 1].type === "line") parts.push({ type: "break", stanza: false })
    parts.push({ type: "line", text, key: i })
  })
  while (parts.length && parts[parts.length - 1].type === "break") parts.pop()

  const title = showTitle ? (
    <h1 style={{
      fontFamily: GARAMOND, fontStyle: "italic", fontSize: `${104 * unit}px`, fontWeight: 600, lineHeight: 0.95, color: c.accent, margin: 0, overflowWrap: "anywhere",
      ...(isBottomTitle
        ? { marginTop: `${40 * unit}px`, paddingTop: `${26 * unit}px`, borderTop: `${4 * unit}px solid ${c.text}` }
        : { marginBottom: `${40 * unit}px`, paddingBottom: `${26 * unit}px`, borderBottom: `${4 * unit}px solid ${c.text}` }),
    }}>
      {poem.title}
    </h1>
  ) : null

  return (
    <div data-layout="runon" style={{ width: "100%", boxSizing: "border-box", color: c.text, textAlign: "left" }}>
      {activeDecor && (
        <div style={{ display: "flex", alignItems: "center", gap: `${16 * unit}px`, fontFamily: MONO, fontSize: `${17 * unit}px`, letterSpacing: `${4 * unit}px`, textTransform: "uppercase", color: c.accent, marginBottom: `${28 * unit}px` }}>
          <span>{activeDecor}</span>
          <span aria-hidden="true" style={{ flex: 1, height: `${2 * unit}px`, background: c.accent }} />
        </div>
      )}
      {!isBottomTitle && title}
      <p style={{ color: c.text, fontFamily: DISPLAY, fontSize: `${50 * unit}px`, fontWeight: 700, lineHeight: 1.12, letterSpacing: `${-0.5 * unit}px`, textTransform: "uppercase", textAlign: "left", margin: 0, overflowWrap: "anywhere" }}>
        {parts.map((part, i) => part.type === "line"
          ? <span key={i}>{part.text}</span>
          : <span key={i} style={{ color: c.accent }}>{part.stanza ? " // " : " / "}</span>
        )}
      </p>
      {isBottomTitle && title}
      {showAuthor && (
        <div style={{ marginTop: `${22 * unit}px`, fontFamily: SANS, fontSize: `${22 * unit}px`, fontWeight: 600, letterSpacing: `${3 * unit}px`, textTransform: "uppercase" }}>
          <Author displayAuthor={displayAuthor} />
        </div>
      )}
    </div>
  )
}

function Spotlight({ c, poem, unit, showTitle, isBottomTitle, showAuthor, displayAuthor, activeDecor }) {
  const { featured, rest } = splitSpotlight(poem.fullText)
  const restLines = rest.split("\n").length
  const featuredSize = featured.length <= 24 ? 120 : featured.length <= 48 ? 92 : 70
  const titleEl = showTitle ? (
    <h1 style={{ fontFamily: SANS, fontSize: `${26 * unit}px`, fontWeight: 700, letterSpacing: `${4 * unit}px`, textTransform: "uppercase", margin: 0, color: c.text, overflowWrap: "anywhere" }}>{poem.title}</h1>
  ) : null
  const authorEl = showAuthor ? (
    <Author displayAuthor={displayAuthor} style={{ fontFamily: SANS, fontSize: `${22 * unit}px`, color: c.accent, whiteSpace: "nowrap" }} />
  ) : null

  return (
    <div data-layout="spotlight" style={{ width: "100%", boxSizing: "border-box", color: c.text, textAlign: "left" }}>
      {(activeDecor || (titleEl && !isBottomTitle)) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: `${24 * unit}px`, marginBottom: `${40 * unit}px` }}>
          {!isBottomTitle ? titleEl : <span />}
          {activeDecor && (
            <span style={{ fontFamily: MONO, fontSize: `${17 * unit}px`, letterSpacing: `${4 * unit}px`, textTransform: "uppercase", color: c.accent, whiteSpace: "nowrap" }}>{activeDecor}</span>
          )}
        </div>
      )}
      <div style={{ position: "relative", fontFamily: GARAMOND, fontStyle: "italic", fontWeight: 600, fontSize: `${featuredSize * unit}px`, lineHeight: 1.02, overflowWrap: "anywhere" }}>
        <span aria-hidden="true" style={{ color: c.accent, fontFamily: SERIF, marginRight: `${8 * unit}px` }}>“</span>
        <span>{featured}</span>
      </div>
      <div aria-hidden="true" style={{ width: `${90 * unit}px`, height: `${5 * unit}px`, background: c.accent, margin: `${44 * unit}px 0` }} />
      {rest && (
        <div style={{ fontFamily: SANS, fontSize: `${26 * unit}px`, lineHeight: 1.75, opacity: 0.82, whiteSpace: "pre-wrap", overflowWrap: "anywhere", columnCount: restLines > 12 ? 2 : 1, columnGap: `${48 * unit}px` }}>
          {rest}
        </div>
      )}
      {((titleEl && isBottomTitle) || authorEl) && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: `${24 * unit}px`, marginTop: `${48 * unit}px`, paddingTop: `${22 * unit}px`, borderTop: `${1.5 * unit}px solid ${c.text}33` }}>
          {isBottomTitle && titleEl ? titleEl : <span />}
          {authorEl}
        </div>
      )}
    </div>
  )
}

const RENDERERS = {
  thread: Thread,
  terminal: Terminal,
  ransom: Ransom,
  cascade: Cascade,
  runon: RunOn,
  spotlight: Spotlight,
}

export default function ExperimentalLayout({ template, ...props }) {
  const Renderer = RENDERERS[template]
  return Renderer ? <Renderer {...props} /> : null
}
