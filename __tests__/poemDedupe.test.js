import { findDuplicatePoemGroups, normalizePoemText, textShingles, textSimilarity } from "../lib/poemDedupe"

const poem = (id, overrides = {}) => ({
  id,
  title: "Whispers",
  fullText: "line one\nline two",
  status: "ANON_SHARE",
  authorId: "guest",
  customAuthorName: "Ann",
  createdAt: new Date(`2026-12-0${id.slice(-1)}T00:00:00Z`),
  _count: { likes: 0, comments: 0, collections: 0 },
  ...overrides,
})

describe("normalizePoemText", () => {
  it("ignores case and whitespace differences", () => {
    expect(normalizePoemText("  Line One\n\nline   TWO ")).toBe("line one line two")
    expect(normalizePoemText(null)).toBe("")
  })
})

describe("findDuplicatePoemGroups", () => {
  it("groups exact copies and keeps the oldest when nobody interacted", () => {
    const { exact, rewrites } = findDuplicatePoemGroups([
      poem("p1"),
      poem("p2", { fullText: "Line one\n line two  " }),
      poem("p3"),
    ])
    expect(exact).toHaveLength(1)
    expect(exact[0].keep.id).toBe("p1")
    expect(exact[0].remove.map(p => p.id)).toEqual(["p2", "p3"])
    expect(rewrites).toHaveLength(0)
  })

  it("keeps the copy with likes or comments even if it is newer", () => {
    const { exact } = findDuplicatePoemGroups([
      poem("p1"),
      poem("p2", { _count: { likes: 2, comments: 1, collections: 0 } }),
    ])
    expect(exact[0].keep.id).toBe("p2")
    expect(exact[0].remove.map(p => p.id)).toEqual(["p1"])
  })

  it("never groups poems from different authors", () => {
    const { exact } = findDuplicatePoemGroups([
      poem("p1", { authorId: "a", status: "PUBLISHED" }),
      poem("p2", { authorId: "b", status: "PUBLISHED" }),
    ])
    expect(exact).toHaveLength(0)
  })

  it("reports Quick Share re-writes separately and keeps the newest wording", () => {
    const { exact, rewrites } = findDuplicatePoemGroups([
      poem("p1", { fullText: "first draft" }),
      poem("p2", { fullText: "second draft" }),
      poem("p3", { fullText: "second draft" }),
    ])
    expect(exact).toHaveLength(1)
    expect(exact[0].keep.id).toBe("p2")
    expect(rewrites).toHaveLength(1)
    expect(rewrites[0].keep.id).toBe("p2")
    expect(rewrites[0].remove.map(p => p.id)).toEqual(["p1"])
  })

  it("does not treat same-titled published poems or different bylines as re-writes", () => {
    const { rewrites } = findDuplicatePoemGroups([
      poem("p1", { status: "PUBLISHED", fullText: "a" }),
      poem("p2", { status: "PUBLISHED", fullText: "b" }),
      poem("p3", { fullText: "c", customAuthorName: "Ann" }),
      poem("p4", { fullText: "d", customAuthorName: "Bo" }),
    ])
    expect(rewrites).toHaveLength(0)
  })
})

describe("textSimilarity", () => {
  it("scores identical text as 1 regardless of case, spacing and punctuation", () => {
    const score = textSimilarity("The rain falls, softly on the roof.", "the rain falls softly\non the roof")
    expect(score.overlap).toBe(1)
    expect(score.containment).toBe(1)
  })

  it("scores unrelated text near 0", () => {
    const score = textSimilarity("the rain falls softly on the roof", "a fox runs across frozen fields tonight")
    expect(score.overlap).toBe(0)
  })

  it("scores a shorter draft as contained in its finished version", () => {
    const draft = "the rain falls softly on the roof tonight"
    const full = `${draft}\nand I count each drop until the morning comes`
    const score = textSimilarity(draft, full)
    expect(score.containment).toBe(1)
    expect(score.overlap).toBeLessThan(1)
  })

  it("handles empty text", () => {
    expect(textSimilarity("", "anything here").overlap).toBe(0)
    expect(textShingles("").size).toBe(0)
    expect(textShingles("one").size).toBe(1)
  })
})

describe("findDuplicatePoemGroups similar text", () => {
  const text = "the rain falls softly on the roof\nand I count each drop until morning"

  it("finds the same text saved under a different title and byline", () => {
    const { exact, rewrites, similar } = findDuplicatePoemGroups([
      poem("p1", { title: "Rain", customAuthorName: "Ann", fullText: text }),
      poem("p2", { title: "Untitled", customAuthorName: "", fullText: text }),
    ])
    expect(exact).toHaveLength(0)
    expect(rewrites).toHaveLength(0)
    expect(similar).toHaveLength(1)
    expect(similar[0].keep.id).toBe("p2")
    expect(similar[0].remove[0]).toMatchObject({ id: "p1", similarity: 1 })
  })

  it("finds a retyped piece with small wording changes", () => {
    const { similar } = findDuplicatePoemGroups([
      poem("p1", { title: "Rain", fullText: text }),
      poem("p2", { title: "Rain at night", fullText: "the rain falls softly on my roof\nand I count every drop until morning" }),
    ])
    expect(similar).toHaveLength(1)
    expect(similar[0].remove[0].similarity).toBeGreaterThanOrEqual(0.5)
    expect(similar[0].remove[0].similarity).toBeLessThan(1)
  })

  it("keeps the signed-in copy of a piece first shared as a guest", () => {
    const { similar } = findDuplicatePoemGroups([
      poem("p1", { title: "Rain", fullText: text, status: "ANON_SHARE", authorId: "guest" }),
      poem("p2", { title: "Rain (final)", fullText: text, status: "PUBLISHED", authorId: "ann" }),
      poem("p3", { title: "Rain again", fullText: text, status: "ANON_SHARE", authorId: "guest" }),
    ])
    expect(similar).toHaveLength(1)
    expect(similar[0].keep.id).toBe("p2")
    expect(similar[0].remove.map(p => p.id).sort()).toEqual(["p1", "p3"])
  })

  it("never pairs two different accounts, even through a shared guest copy", () => {
    const { similar } = findDuplicatePoemGroups([
      poem("p1", { fullText: text, status: "PUBLISHED", authorId: "ann", title: "A" }),
      poem("p2", { fullText: text, status: "PUBLISHED", authorId: "bo", title: "B" }),
    ])
    expect(similar).toHaveLength(0)

    const chained = findDuplicatePoemGroups([
      poem("p1", { fullText: text, status: "PUBLISHED", authorId: "ann", title: "A" }),
      poem("p2", { fullText: text, status: "ANON_SHARE", authorId: "guest", title: "G" }),
      poem("p3", { fullText: text, status: "PUBLISHED", authorId: "bo", title: "B" }),
    ]).similar
    const removed = chained.flatMap(g => g.remove.map(p => p.id))
    expect(removed).toEqual(["p2"])
  })

  it("leaves different poems alone", () => {
    const { similar } = findDuplicatePoemGroups([
      poem("p1", { title: "Rain", fullText: text }),
      poem("p2", { title: "Snow", fullText: "white silence settles over the field\nwhere nothing moves but the wind" }),
    ])
    expect(similar).toHaveLength(0)
  })

  it("does not list a copy twice when it is already a re-write", () => {
    const { rewrites, similar } = findDuplicatePoemGroups([
      poem("p1", { fullText: text }),
      poem("p2", { fullText: `${text}\none more line` }),
    ])
    expect(rewrites).toHaveLength(1)
    expect(similar).toHaveLength(0)
  })
})
