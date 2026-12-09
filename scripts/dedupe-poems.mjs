// Lists (and optionally deletes) duplicated poems.
//
//   node --env-file=.env scripts/dedupe-poems.mjs                    # dry run: list only
//   node --env-file=.env scripts/dedupe-poems.mjs --apply            # delete exact duplicates
//   node --env-file=.env scripts/dedupe-poems.mjs --apply --include-rewrites
//        # also delete older Quick Share copies of the same title with different text
//   node --env-file=.env scripts/dedupe-poems.mjs --apply --include-similar
//        # also delete copies whose text matches or nearly matches, under any title
//        # (check the listed similarity scores before using this)
//
// Deleting a poem cascades to its likes, comments, images and reports.
import { prisma } from "../lib/prisma.js"
import { findDuplicatePoemGroups } from "../lib/poemDedupe.js"

const args = new Set(process.argv.slice(2))
const apply = args.has("--apply")
const includeRewrites = args.has("--include-rewrites")
const includeSimilar = args.has("--include-similar")

function describe(poem) {
  const c = poem._count
  return `${poem.id}  ${poem.createdAt.toISOString()}  ${poem.status}  ${poem.fullText.length} chars  likes=${c.likes} comments=${c.comments} collections=${c.collections}`
}

function print(label, groups) {
  console.log(`\n${label}: ${groups.length} group(s)`)
  for (const { keep, remove } of groups) {
    console.log(`\n  "${keep.title}" (${keep.customAuthorName || keep.author?.name || keep.authorId})`)
    console.log(`    keep    ${describe(keep)}`)
    for (const p of remove) {
      const score = p.similarity !== undefined ? `  similarity=${p.similarity}` : ""
      const title = p.title !== keep.title ? `  title="${p.title}"` : ""
      console.log(`    remove  ${describe(p)}${score}${title}`)
    }
  }
}

async function main() {
  const poems = await prisma.poem.findMany({
    select: {
      id: true, title: true, fullText: true, status: true, authorId: true,
      customAuthorName: true, createdAt: true,
      author: { select: { name: true } },
      _count: { select: { likes: true, comments: true, collections: true } },
    },
    orderBy: { createdAt: "asc" },
  })

  const { exact, rewrites, similar } = findDuplicatePoemGroups(poems)
  print("Exact duplicates (same author, title and text)", exact)
  print("Quick Share re-writes (same title, different text)", rewrites)
  print("Same or similar text under a different title or byline", similar)

  const ids = exact.flatMap(g => g.remove.map(p => p.id))
  if (includeRewrites) ids.push(...rewrites.flatMap(g => g.remove.map(p => p.id)))
  if (includeSimilar) ids.push(...similar.flatMap(g => g.remove.map(p => p.id)))

  if (!apply) {
    const flags = [includeRewrites && " --include-rewrites", includeSimilar && " --include-similar"].filter(Boolean).join("")
    console.log(`\nDry run. ${ids.length} poem(s) would be deleted. Re-run with --apply${flags} to delete them.`)
    if (!includeRewrites && rewrites.length) console.log("Add --include-rewrites to count the re-writes above.")
    if (!includeSimilar && similar.length) console.log("Add --include-similar to count the similar-text copies above.")
    return
  }
  if (ids.length === 0) {
    console.log("\nNothing to delete.")
    return
  }
  const result = await prisma.poem.deleteMany({ where: { id: { in: ids } } })
  console.log(`\nDeleted ${result.count} poem(s).`)
}

main()
  .catch(err => {
    console.error(err)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
