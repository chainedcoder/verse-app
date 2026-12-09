const accentDefs = {
  indigo: { h: 235, s: 45 },
  rose: { h: 348, s: 60 },
  emerald: { h: 160, s: 50 },
  amber: { h: 32, s: 65 },
  violet: { h: 270, s: 50 },
  ocean: { h: 200, s: 60 },
}

function hsl(h, s, l) {
  return `hsl(${h}, ${s}%, ${l}%)`
}

export const EXPORT_FONT_EMBED_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=IBM+Plex+Mono:ital,wght@0,400;0,500;0,600;1,400&family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400;1,700&family=Syne:wght@600;700;800&display=swap');
`

export const LAYOUT_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "new", label: "New experiments" },
  { id: "experimental", label: "Fresh & Experimental" },
  { id: "bottom", label: "Title at Bottom" },
  { id: "illustrated", label: "Illustrated" },
  { id: "classic", label: "Classic" },
]

export function getExportPalettes(accent = "indigo") {
  const def = accentDefs[accent] || accentDefs.indigo
  return {
    siteview: [
      { bg: "#faf8f4", text: "#1a1a2e", accent: hsl(def.h, def.s, 22), label: "Light" },
      { bg: "#0e0e1a", text: "#e8e4dc", accent: hsl(def.h, def.s, 72), label: "Dark" },
    ],
    minimal: [
      { bg: "#ffffff", text: "#1a1a1a", accent: "#1a1a2e", label: "Crisp" },
      { bg: "#f9f6f0", text: "#2c2820", accent: "#4a3f35", label: "Warm paper" },
      { bg: "#e8e6e1", text: "#1a1a1a", accent: "#222222", label: "Stone" },
    ],
    dark: [
      { bg: "#12112a", text: "#e8e0d4", accent: "#8c84d6", label: "Nocturne" },
      { bg: "#1a1a1a", text: "#e8e8e8", accent: "#a8a8a8", label: "Obsidian" },
      { bg: "#11221c", text: "#d4e8dd", accent: "#6eb394", label: "Pine" },
    ],
    love: [
      { bg: "#f5f0e4", text: "#1a1a1a", accent: "#c0392b", label: "Crimson" },
      { bg: "#fff0f3", text: "#2a1a1c", accent: "#d65a73", label: "Blush" },
      { bg: "#fcedea", text: "#2c1e1c", accent: "#b05050", label: "Rosewood" },
      { bg: "#171923", text: "#f2e8e5", accent: "#e8a6b5", label: "Midnight" },
      { bg: "#301b26", text: "#fae9ed", accent: "#e9b7a2", label: "Burgundy" },
      { bg: "#202020", text: "#f5eee3", accent: "#d9c49c", label: "Charcoal" },
    ],
    story: [
      { bg: "#2d1f3d", text: "#f0e8ff", accent: "#9b7eb8", label: "Plum" },
      { bg: "#0d1117", text: "#c9d1d9", accent: "#58a6ff", label: "Night" },
      { bg: "#3d261f", text: "#ffece8", accent: "#d97c66", label: "Clay" },
      { bg: "#ffffff", text: "#252334", accent: "#62567e", label: "White" },
      { bg: "#faf6ed", text: "#383129", accent: "#80633f", label: "Ivory" },
      { bg: "#edf2f5", text: "#243642", accent: "#42677b", label: "Mist" },
    ],
    // New structural experiments
    thread: [
      { bg: "#f2f2f7", surface: "#e5e5ea", text: "#1c1c1e", accent: "#0a84ff", bubbleText: "#ffffff", label: "Daylight" },
      { bg: "#0b141a", surface: "#1f2c34", text: "#e9edef", accent: "#00a884", bubbleText: "#06130f", label: "Night chat" },
      { bg: "#fff4ec", surface: "#ffe2cf", text: "#3b2418", accent: "#ff6b4a", bubbleText: "#ffffff", label: "Peach" },
    ],
    terminal: [
      { bg: "#1e1f29", surface: "#282a36", bar: "#191a21", text: "#f8f8f2", accent: "#ff79c6", accent2: "#50fa7b", comment: "#8d99c8", label: "Vampire" },
      { bg: "#e9e3d0", surface: "#fdf6e3", bar: "#eee8d5", text: "#586e75", accent: "#cb4b16", accent2: "#268bd2", comment: "#93a1a1", label: "Solar paper" },
      { bg: "#020a04", surface: "#06140a", bar: "#020a04", text: "#a6f7b8", accent: "#39ff6a", accent2: "#d6ff5c", comment: "#4c8a5c", label: "Phosphor" },
    ],
    ransom: [
      { bg: "#efe9dc", text: "#151515", accent: "#c2261d", tape: "rgba(250, 214, 92, 0.85)", label: "Newsprint", scraps: [["#ffffff", "#151515"], ["#151515", "#f5f1e6"], ["#f4d35e", "#151515"], ["#e8e2d0", "#3a3a3a"], ["#c2261d", "#ffffff"], ["#dfe7ef", "#1d3557"]] },
      { bg: "#16161a", text: "#fffffe", accent: "#ff4fa3", tape: "rgba(127, 255, 212, 0.8)", label: "Club flyer", scraps: [["#ff4fa3", "#16161a"], ["#7fffd4", "#16161a"], ["#fffffe", "#16161a"], ["#ffd23f", "#16161a"], ["#2b2bff", "#fffffe"], ["#2a2a33", "#fffffe"]] },
      { bg: "#e4e4e0", text: "#111111", accent: "#111111", tape: "rgba(255, 255, 255, 0.75)", label: "Photocopy", scraps: [["#ffffff", "#111111"], ["#111111", "#ffffff"], ["#cfcfca", "#111111"], ["#f7f7f3", "#444444"]] },
    ],
    cascade: [
      { bg: "#f6f1e7", text: "#2a2522", accent: "#d1495b", label: "Terrace" },
      { bg: "#0f1b2d", text: "#e6edf7", accent: "#f2a541", label: "Night steps" },
      { bg: "#e8f0e3", text: "#1f3326", accent: "#4f772d", label: "Hillside" },
    ],
    runon: [
      { bg: "#f3efe6", text: "#121212", accent: "#e4572e", label: "Breathless" },
      { bg: "#101010", text: "#f2f2f2", accent: "#c6ff00", label: "Volt" },
      { bg: "#1b2cc1", text: "#f6f3ea", accent: "#ffd400", label: "Klein" },
    ],
    spotlight: [
      { bg: "#fbf8f2", text: "#1d1b19", accent: "#b5523b", label: "Gallery white" },
      { bg: "#14110f", text: "#f4ece1", accent: "#e0b15a", label: "Stage light" },
      { bg: "#eae6f5", text: "#231d3a", accent: "#6a4cc3", label: "Lavender" },
    ],
    // Experimental & Bottom-title layouts
    gallery: [
      { bg: "#ece8df", surface: "#faf8f3", text: "#1f1d1a", accent: "#8f6b43", label: "Limestone" },
      { bg: "#121316", surface: "#1c1e24", text: "#f1ede4", accent: "#d1b27c", label: "Obsidian" },
      { bg: "#e5d3c3", surface: "#fbf5ef", text: "#2e1f18", accent: "#9c4e2f", label: "Ochre clay" },
    ],
    cinema: [
      { bg: "#090a0f", surface: "#151a2e", text: "#f4efe6", accent: "#e8b461", label: "Noir 35mm" },
      { bg: "#14100d", surface: "#261d17", text: "#f5eadc", accent: "#d99262", label: "Sepia reel" },
      { bg: "#081417", surface: "#10282e", text: "#eaf5f3", accent: "#f07c65", label: "Neon dusk" },
    ],
    polaroid: [
      { bg: "#dfd9ce", surface: "#ffffff", frame: "#1b1d24", frameText: "#f2eee6", text: "#1c1b18", accent: "#7c654d", label: "Classic" },
      { bg: "#cfd4c8", surface: "#faf6ec", frame: "#283329", frameText: "#eef2e6", text: "#262a22", accent: "#627355", label: "Botanic film" },
      { bg: "#1d1e24", surface: "#f6f2ea", frame: "#14182a", frameText: "#ebe8f5", text: "#1c1d24", accent: "#8a6d3b", label: "Midnight" },
    ],
    receipt: [
      { bg: "#d9d2c5", surface: "#fbf9f4", text: "#1e1e1c", accent: "#5a5347", label: "Thermal" },
      { bg: "#c5d3cb", surface: "#f8fbf8", text: "#1b2e24", accent: "#3d6b53", label: "Mint stub" },
      { bg: "#17161a", surface: "#f2ece1", text: "#1c1917", accent: "#b45309", label: "Night ticket" },
    ],
    swiss: [
      { bg: "#f4f1ea", text: "#111111", accent: "#d62828", label: "Zurich red" },
      { bg: "#f5f4ee", text: "#111318", accent: "#1d4ed8", label: "Bauhaus blue" },
      { bg: "#121212", text: "#f4f4f0", accent: "#c8ff3d", label: "Signal acid" },
    ],
    broadside: [
      { bg: "#f2ede2", text: "#1b1a17", accent: "#8b2635", label: "Newsprint" },
      { bg: "#1c1f24", text: "#ede9df", accent: "#d4a359", label: "Evening ink" },
      { bg: "#f7e5dd", text: "#221814", accent: "#9e2a2b", label: "Salmon press" },
    ],
    monolith: [
      { bg: "#f7f5f0", panel: "#1d3557", panelText: "#f5f2eb", text: "#181a20", accent: "#e63946", label: "Cobalt" },
      { bg: "#151517", panel: "#b8332a", panelText: "#fcf6ef", text: "#f2eee6", accent: "#f2b880", label: "Vermilion" },
      { bg: "#f3f1ea", panel: "#254031", panelText: "#f3f5ec", text: "#1e241f", accent: "#a37b45", label: "Moss" },
      { bg: "#1c1526", panel: "#d4a853", panelText: "#1c1526", text: "#f4eef9", accent: "#e5c685", label: "Gilded plum" },
    ],
    typewriter: [
      { bg: "#f6f0df", text: "#24211c", accent: "#b9382c", rule: "rgba(36,33,28,0.12)", label: "Manila" },
      { bg: "#0f2942", text: "#e6f1ff", accent: "#62b0e8", rule: "rgba(230,241,255,0.14)", label: "Blueprint" },
      { bg: "#1c1c1e", text: "#dedbd2", accent: "#e08e45", rule: "rgba(222,219,210,0.12)", label: "Carbon" },
    ],
    brutalist: [
      { bg: "#f7f5eb", surface: "#ffffff", text: "#111111", accent: "#ff4d2e", badgeText: "#ffffff", label: "Riso flame" },
      { bg: "#f2efe4", surface: "#fffdf7", text: "#111111", accent: "#2541b2", badgeText: "#ffffff", label: "Riso cobalt" },
      { bg: "#121212", surface: "#1c1c1c", text: "#f7f7f2", accent: "#c8ff00", badgeText: "#111111", label: "Riso volt" },
    ],
    // Original creative layouts (palettes & labels preserved)
    botanical: [
      { bg: "#f3f1e6", text: "#293e32", accent: "#526c49", label: "Sage" },
      { bg: "#142e26", text: "#edf0df", accent: "#b4c998", label: "Forest" },
      { bg: "#fbf2e9", text: "#51392d", accent: "#9a573b", label: "Terracotta" },
    ],
    celestial: [
      { bg: "#141b32", text: "#eeeaf5", accent: "#d6bd86", label: "Starlight" },
      { bg: "#f8f5ee", text: "#343046", accent: "#786136", label: "Daybreak" },
      { bg: "#30243c", text: "#f4eafa", accent: "#d8b3d9", label: "Dusk" },
    ],
    solstice: [
      { bg: "#fbefe0", text: "#573729", accent: "#a55332", label: "Apricot" },
      { bg: "#2b2327", text: "#f8e9d5", accent: "#e2ad75", label: "Ember" },
      { bg: "#f7f4eb", text: "#414a3b", accent: "#68714c", label: "Olive" },
    ],
    tidal: [
      { bg: "#eaf3f1", text: "#234943", accent: "#38796d", label: "Sea glass" },
      { bg: "#142c3c", text: "#e5f1f3", accent: "#9fc9d2", label: "Deep sea" },
      { bg: "#faf5ec", text: "#524735", accent: "#88734c", label: "Sand" },
    ],
    editorial: [
      { bg: "#f8f5ef", text: "#28252a", accent: "#9c382d", label: "Vermilion" },
      { bg: "#202124", text: "#f2eee6", accent: "#dbbd85", label: "Ink" },
      { bg: "#f0edf7", text: "#322e43", accent: "#69518b", label: "Lilac" },
    ],
  }
}

export const CLASSIC_LAYOUTS = [
  { id: "siteview", title: "Site view", desc: "As seen on Verse", category: "classic", defaultTitlePosition: "top", defaultDecorText: null },
  { id: "minimal", title: "Minimal", desc: "Quiet gallery rule", category: "classic", defaultTitlePosition: "top", defaultDecorText: null },
  { id: "dark", title: "Dark cinematic", desc: "Deep and moody", category: "classic", defaultTitlePosition: "top", defaultDecorText: null },
  { id: "love", title: "Love letter", desc: "Elegant romance", category: "classic", defaultTitlePosition: "top", defaultDecorText: null },
  { id: "story", title: "Story format", desc: "Instagram 9:16", category: "classic", defaultTitlePosition: "top", defaultDecorText: "verse.app" },
]

export const CREATIVE_LAYOUTS = [
  {
    id: "thread",
    title: "Text thread",
    desc: "Your poem as a message chat",
    category: "new",
    defaultTitlePosition: "top",
    defaultDecorText: "Today 2:14 AM",
  },
  {
    id: "terminal",
    title: "Source code",
    desc: "Editor window · numbered lines",
    category: "new",
    defaultTitlePosition: "top",
    defaultDecorText: "main ● saved",
  },
  {
    id: "ransom",
    title: "Ransom note",
    desc: "Cut-out magazine letters",
    category: "new",
    defaultTitlePosition: "top",
    defaultDecorText: "Read carefully",
  },
  {
    id: "cascade",
    title: "Staircase",
    desc: "Lines step down the page",
    category: "new",
    defaultTitlePosition: "top",
    defaultDecorText: "Step by step",
  },
  {
    id: "runon",
    title: "Text wall",
    desc: "One breath · title below",
    category: "new",
    defaultTitlePosition: "bottom",
    defaultDecorText: "One breath, no pauses",
  },
  {
    id: "spotlight",
    title: "Spotlight line",
    desc: "First line, larger than life",
    category: "new",
    defaultTitlePosition: "bottom",
    defaultDecorText: "In focus",
  },
  {
    id: "gallery",
    title: "Gallery plaque",
    desc: "Museum frame · title below",
    category: "experimental",
    defaultTitlePosition: "bottom",
    defaultDecorText: "PLATE IV · PERMANENT COLLECTION",
  },
  {
    id: "cinema",
    title: "Cinema frame",
    desc: "35mm letterbox · title below",
    category: "experimental",
    defaultTitlePosition: "bottom",
    defaultDecorText: "SCENE 01 · 35MM",
  },
  {
    id: "polaroid",
    title: "Instant frame",
    desc: "Photo card · title below",
    category: "experimental",
    defaultTitlePosition: "bottom",
    defaultDecorText: "CAPTURED IN VERSE",
  },
  {
    id: "receipt",
    title: "Poetic receipt",
    desc: "Ticket stub · title below",
    category: "experimental",
    defaultTitlePosition: "bottom",
    defaultDecorText: "ADMIT ONE · POETRY PRESS",
  },
  {
    id: "swiss",
    title: "Swiss grid",
    desc: "Asymmetric modernist poster",
    category: "experimental",
    defaultTitlePosition: "top",
    defaultDecorText: "NO. 01 / ARCHIVE",
  },
  {
    id: "broadside",
    title: "Broadside press",
    desc: "Newspaper masthead & drop cap",
    category: "experimental",
    defaultTitlePosition: "top",
    defaultDecorText: "THE VERSE GAZETTE · EDITION I",
  },
  {
    id: "monolith",
    title: "Split poster",
    desc: "Two-tone architectural block",
    category: "experimental",
    defaultTitlePosition: "top",
    defaultDecorText: "SELECTED VERSE",
  },
  {
    id: "typewriter",
    title: "Draft sheet",
    desc: "Lined archival manuscript",
    category: "experimental",
    defaultTitlePosition: "top",
    defaultDecorText: "DRAFT NO. 01",
  },
  {
    id: "brutalist",
    title: "Zine cutout",
    desc: "Risograph frame & line index",
    category: "experimental",
    defaultTitlePosition: "top",
    defaultDecorText: "ZINE ISSUE // 01",
  },
  {
    id: "solstice",
    title: "Solstice",
    desc: "Warm arches & sunlit verse",
    category: "illustrated",
    defaultTitlePosition: "top",
    defaultDecorText: "Words for the golden hour",
  },
  {
    id: "tidal",
    title: "Tidal",
    desc: "Flowing lines & sea glass",
    category: "illustrated",
    defaultTitlePosition: "top",
    defaultDecorText: "Let the words find shore",
  },
  {
    id: "editorial",
    title: "Editorial",
    desc: "Magazine spread & fine rules",
    category: "illustrated",
    defaultTitlePosition: "top",
    defaultDecorText: "Poetry / collected words",
  },
  {
    id: "botanical",
    title: "Botanical press",
    desc: "Pressed leaves & quiet verse",
    category: "illustrated",
    defaultTitlePosition: "top",
    defaultDecorText: "The poetry herbarium",
  },
  {
    id: "celestial",
    title: "Celestial",
    desc: "Moonlight & golden orbits",
    category: "illustrated",
    defaultTitlePosition: "top",
    defaultDecorText: "A little light, in words",
  },
]

export const ALL_LAYOUTS = [...CLASSIC_LAYOUTS, ...CREATIVE_LAYOUTS]

export function getLayoutMeta(templateId) {
  return ALL_LAYOUTS.find(layout => layout.id === templateId) || CLASSIC_LAYOUTS[0]
}
