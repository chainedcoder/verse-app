// Finds poems that were saved more than once (e.g. a guest re-typing a piece
// after the Quick Share draft was lost). Pure logic so it can be unit tested;
// scripts/dedupe-poems.mjs does the database work.

export function normalizePoemText(value) {
  return (value || "").replace(/\s+/g, " ").trim().toLowerCase()
}

function engagement(poem) {
  const c = poem._count || {}
  return (c.likes || 0) + (c.comments || 0) + (c.collections || 0)
}

function time(poem) {
  return new Date(poem.createdAt).getTime()
}

/**
 * Pick which copy to keep.
 * exact: keep the copy people interacted with most, then the oldest (its link
 *        is the one most likely to have been shared).
 * rewrite: keep the copy people interacted with most, then the newest (the
 *          latest wording of a piece the author typed again).
 */
function pickKeeper(poems, kind) {
  return [...poems].sort((a, b) => {
    const diff = engagement(b) - engagement(a)
    if (diff !== 0) return diff
    if (kind === "similar") {
      // A guest piece later posted from a real account: keep the account's copy.
      const guest = (a.status === "ANON_SHARE") - (b.status === "ANON_SHARE")
      if (guest !== 0) return guest
    }
    return kind === "exact" ? time(a) - time(b) : time(b) - time(a)
  })[0]
}

const SHINGLE_SIZE = 2
const MIN_SHINGLES = 4

/** Set of overlapping word pairs, the unit the similarity score compares. */
export function textShingles(value) {
  const words = normalizePoemText(value).replace(/[^\p{L}\p{N}\s']/gu, " ").split(/\s+/).filter(Boolean)
  const shingles = new Set()
  if (words.length < SHINGLE_SIZE) {
    if (words.length) shingles.add(words.join(" "))
    return shingles
  }
  for (let i = 0; i <= words.length - SHINGLE_SIZE; i++) {
    shingles.add(words.slice(i, i + SHINGLE_SIZE).join(" "))
  }
  return shingles
}

/**
 * How alike two texts are, 0 to 1.
 * overlap: shared word pairs relative to both texts (Dice coefficient).
 * containment: shared word pairs relative to the shorter text, which catches
 *   a half-finished draft that was later completed.
 */
export function textSimilarity(a, b) {
  const sa = a instanceof Set ? a : textShingles(a)
  const sb = b instanceof Set ? b : textShingles(b)
  if (!sa.size || !sb.size) return { overlap: 0, containment: 0 }
  let shared = 0
  const [small, large] = sa.size <= sb.size ? [sa, sb] : [sb, sa]
  for (const s of small) if (large.has(s)) shared++
  return {
    overlap: (2 * shared) / (sa.size + sb.size),
    containment: shared / small.size,
    smallerSize: small.size,
  }
}

export const SIMILARITY_THRESHOLDS = { overlap: 0.5, containment: 0.8 }

function isSimilar(score) {
  if (score.overlap >= SIMILARITY_THRESHOLDS.overlap) return true
  return score.smallerSize >= MIN_SHINGLES && score.containment >= SIMILARITY_THRESHOLDS.containment
}

/**
 * Two poems can be copies of each other only if the same account wrote both,
 * or one of them is a guest Quick Share (the guest may have signed up and
 * posted it again). Two different accounts are never paired.
 */
function canPair(a, b) {
  return a.authorId === b.authorId || a.status === "ANON_SHARE" || b.status === "ANON_SHARE"
}

function findSimilarGroups(poems) {
  const shingles = poems.map(p => textShingles(p.fullText))
  const parent = poems.map((_, i) => i)
  const root = i => (parent[i] === i ? i : (parent[i] = root(parent[i])))

  for (let i = 0; i < poems.length; i++) {
    for (let j = i + 1; j < poems.length; j++) {
      if (!canPair(poems[i], poems[j])) continue
      const score = textSimilarity(shingles[i], shingles[j])
      if (!isSimilar(score)) continue
      parent[root(j)] = root(i)
    }
  }

  const byRoot = new Map()
  poems.forEach((poem, i) => {
    const r = root(i)
    if (!byRoot.has(r)) byRoot.set(r, [])
    byRoot.get(r).push(i)
  })

  const groups = []
  for (const members of byRoot.values()) {
    if (members.length < 2) continue
    const keep = pickKeeper(members.map(i => poems[i]), "similar")
    const keepIndex = poems.indexOf(keep)
    // A group can chain two accounts through a guest copy; only ever remove
    // guest copies or copies from the kept poem's own account.
    const remove = members
      .filter(i => i !== keepIndex)
      .filter(i => poems[i].status === "ANON_SHARE" || poems[i].authorId === keep.authorId)
      .map(i => {
        const score = textSimilarity(shingles[i], shingles[keepIndex])
        return { ...poems[i], similarity: Math.round(Math.max(score.overlap, score.containment) * 100) / 100 }
      })
    if (remove.length) groups.push({ keep, remove })
  }
  return groups
}

/**
 * @param {Array} poems rows with id, title, fullText, status, authorId,
 *   customAuthorName, createdAt and optional _count {likes, comments, collections}
 * @returns {{ exact: Array, rewrites: Array, similar: Array }} groups of { keep, remove[] }
 *   exact: same author, title and text (any status).
 *   rewrites: Quick Share (ANON_SHARE) pieces with the same author, byline and
 *     title but different text, left over after exact groups are collapsed.
 *   similar: the same or nearly the same text under any title or byline,
 *     left over after the groups above. Each removed poem carries a
 *     `similarity` score (0 to 1) against the kept one.
 */
export function findDuplicatePoemGroups(poems) {
  const byExact = new Map()
  for (const poem of poems) {
    const key = [poem.authorId, normalizePoemText(poem.title), normalizePoemText(poem.fullText)].join("\u0000")
    if (!byExact.has(key)) byExact.set(key, [])
    byExact.get(key).push(poem)
  }

  const exact = []
  const survivors = []
  for (const group of byExact.values()) {
    if (group.length < 2) {
      survivors.push(group[0])
      continue
    }
    const keep = pickKeeper(group, "exact")
    exact.push({ keep, remove: group.filter(p => p.id !== keep.id) })
    survivors.push(keep)
  }

  const byTitle = new Map()
  for (const poem of survivors) {
    if (poem.status !== "ANON_SHARE") continue
    const key = [poem.authorId, normalizePoemText(poem.customAuthorName), normalizePoemText(poem.title)].join("\u0000")
    if (!byTitle.has(key)) byTitle.set(key, [])
    byTitle.get(key).push(poem)
  }

  const rewrites = []
  const rewritten = new Set()
  for (const group of byTitle.values()) {
    if (group.length < 2) continue
    const keep = pickKeeper(group, "rewrite")
    const remove = group.filter(p => p.id !== keep.id)
    remove.forEach(p => rewritten.add(p.id))
    rewrites.push({ keep, remove })
  }

  const similar = findSimilarGroups(survivors.filter(p => !rewritten.has(p.id)))

  return { exact, rewrites, similar }
}
