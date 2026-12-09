import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { cookies } from "next/headers"
import Link from "next/link"
import ExportPageClient from "@/components/ExportPageClient"
import { ANON_SHARE_COOKIE, verifyAnonShareIds } from "@/lib/anonShareAuth"

export const dynamic = "force-dynamic"

export default async function ExportPage(props) {
  const params = await props.params
  const poemId = params.id

  const [poem, session, cookieStore] = await Promise.all([
    prisma.poem.findUnique({
      where: { id: poemId },
      include: {
        author: true
      }
    }),
    auth(),
    cookies(),
  ])

  if (!poem) {
    return (
      <div className="container" style={{ padding: "60px 0", textAlign: "center" }}>
        <h2 style={{ marginBottom: "8px" }}>Poem not found</h2>
        <Link href="/" className="btn btn-primary">Back to feed</Link>
      </div>
    )
  }

  const ownedAnonIds = verifyAnonShareIds(cookieStore.get(ANON_SHARE_COOKIE)?.value)
  const isOwner = Boolean(session?.user?.id && poem.authorId === session.user.id)
  const canEditAnonShare = poem.status === "ANON_SHARE" && (isOwner || ownedAnonIds.includes(poem.id))
  const canEditPoem = poem.status !== "ANON_SHARE" && isOwner

  const safePoem = JSON.parse(JSON.stringify(poem))
  return (
    <ExportPageClient
      poem={safePoem}
      author={safePoem.author}
      canEditAnonShare={canEditAnonShare}
      canEditPoem={canEditPoem}
    />
  )
}
