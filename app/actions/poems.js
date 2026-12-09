"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"
import { uploadFileToS3 } from "@/lib/s3"
import { ANON_SHARE_COOKIE, addAnonShareId, signAnonShareIds, verifyAnonShareIds } from "@/lib/anonShareAuth"

async function getOwnedAnonShareIds() {
  try {
    const cookieStore = await cookies()
    const raw = cookieStore.get(ANON_SHARE_COOKIE)?.value
    return verifyAnonShareIds(raw)
  } catch {
    return []
  }
}

async function recordOwnedAnonShareId(poemId) {
  try {
    const cookieStore = await cookies()
    const existing = verifyAnonShareIds(cookieStore.get(ANON_SHARE_COOKIE)?.value)
    const updated = addAnonShareId(existing, poemId)
    cookieStore.set(ANON_SHARE_COOKIE, signAnonShareIds(updated), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    })
  } catch {
    // Ignore cookie errors outside of a request context (e.g., unit tests)
  }
}

async function canModifyAnonShare(poem, session) {
  if (!poem || poem.status !== "ANON_SHARE") return false
  if (session?.user?.id && poem.authorId === session.user.id) return true
  const ownedIds = await getOwnedAnonShareIds()
  return ownedIds.includes(poem.id)
}

export async function createPoem(formData) {
  const session = await auth()
  if (!session?.user) {
    redirect("/login")
  }

  const title = formData.get("title")?.toString().trim()
  const excerpt = formData.get("excerpt")?.toString().trim()
  const fullText = formData.get("fullText")?.toString().trim()
  const tagsString = formData.get("tags")?.toString().trim() || ""
  const status = formData.get("status")?.toString() === "DRAFT" ? "DRAFT" : "PUBLISHED"
  const isPrivate = formData.get("isPrivate") === "true"
  const customAuthorName = formData.get("customAuthorName")?.toString().trim() || null
  let vibeConfig = []
  try {
    vibeConfig = JSON.parse(formData.get("vibeConfig")?.toString() || "[]")
  } catch (e) {
    vibeConfig = []
  }

  if (!title || !fullText) {
    return { error: "Title and body are required." }
  }

  const generatedExcerpt = excerpt || fullText.split("\n").slice(0, 2).join("\n")
  const tagsArray = tagsString.split(',').map(t => t.trim()).filter(Boolean)

  const imageFiles = formData.getAll("images").filter(f => f && f.size > 0)
  const uploadedImages = []
  
  for (const file of imageFiles) {
    try {
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const ext = file.name.split('.').pop()
      const filename = `poem-${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`
      const url = await uploadFileToS3(buffer, filename, file.type)
      uploadedImages.push({ url, alt: file.name })
    } catch (e) {
      console.error("Error uploading poem image:", e)
    }
  }

  const poem = await prisma.poem.create({
    data: {
      title,
      excerpt: generatedExcerpt,
      fullText,
      status,
      isPrivate,
      vibeConfig,
      customAuthorName,
      tags: {
        connectOrCreate: tagsArray.map(tag => ({
          where: { name: tag },
          create: { name: tag }
        }))
      },
      images: {
        create: uploadedImages
      },
      authorId: session.user.id
    }
  })

  redirect(`/poem/${poem.id}`)
}

export async function updatePoem(poemId, formData) {
  const session = await auth()
  if (!session?.user) {
    return { error: "Unauthorized" }
  }

  const poem = await prisma.poem.findUnique({ where: { id: poemId } })
  if (!poem || poem.authorId !== session.user.id) {
    return { error: "Unauthorized" }
  }

  const title = formData.get("title")?.toString().trim()
  const excerpt = formData.get("excerpt")?.toString().trim()
  const fullText = formData.get("fullText")?.toString().trim()
  const tagsString = formData.get("tags")?.toString().trim() || ""
  const status = formData.get("status")?.toString() === "DRAFT" ? "DRAFT" : "PUBLISHED"
  const isPrivate = formData.get("isPrivate") === "true"
  const customAuthorName = formData.get("customAuthorName")?.toString().trim() || null
  let vibeConfig = []
  try {
    vibeConfig = JSON.parse(formData.get("vibeConfig")?.toString() || "[]")
  } catch (e) {
    vibeConfig = []
  }

  if (!title || !fullText) {
    return { error: "Title and body are required." }
  }

  const generatedExcerpt = excerpt || fullText.split("\n").slice(0, 2).join("\n")
  const tagsArray = tagsString.split(',').map(t => t.trim()).filter(Boolean)

  const imageFiles = formData.getAll("images").filter(f => f && f.size > 0)
  const uploadedImages = []
  
  for (const file of imageFiles) {
    try {
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const ext = file.name.split('.').pop()
      const filename = `poem-${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`
      const url = await uploadFileToS3(buffer, filename, file.type)
      uploadedImages.push({ url, alt: file.name })
    } catch (e) {
      console.error("Error uploading poem image:", e)
    }
  }

  const updateData = {
    title,
    excerpt: generatedExcerpt,
    fullText,
    status,
    isPrivate,
    vibeConfig,
    customAuthorName,
    tags: {
      set: [], // clear existing tags
      connectOrCreate: tagsArray.map(tag => ({
        where: { name: tag },
        create: { name: tag }
      }))
    }
  }

  if (uploadedImages.length > 0) {
    updateData.images = {
      create: uploadedImages
    }
  }

  await prisma.poem.update({
    where: { id: poemId },
    data: updateData
  })

  revalidatePath(`/poem/${poemId}`)
  revalidatePath('/')
  redirect(`/poem/${poemId}`)
}

export async function toggleFeatured(poemId) {
  const session = await auth()
  if (!session?.user) {
    return { error: "Unauthorized" }
  }

  const poem = await prisma.poem.findUnique({ where: { id: poemId } })
  if (!poem || poem.authorId !== session.user.id) {
    return { error: "Unauthorized" }
  }

  await prisma.poem.update({
    where: { id: poemId },
    data: { featured: !poem.featured }
  })
  
  revalidatePath(`/poem/${poemId}`)
  revalidatePath('/')
  return { success: true }
}

export async function deletePoem(poemId) {
  const session = await auth()
  if (!session?.user) {
    return { error: "Unauthorized" }
  }

  const poem = await prisma.poem.findUnique({ where: { id: poemId } })
  if (!poem || poem.authorId !== session.user.id) {
    return { error: "Unauthorized" }
  }

  await prisma.poem.update({
    where: { id: poemId },
    data: { status: "DELETED" }
  })
  
  revalidatePath('/')
  return { success: true }
}

export async function restorePoem(poemId) {
  const session = await auth()
  if (!session?.user) {
    return { error: "Unauthorized" }
  }

  const poem = await prisma.poem.findUnique({ where: { id: poemId } })
  if (!poem || poem.authorId !== session.user.id) {
    return { error: "Unauthorized" }
  }

  await prisma.poem.update({
    where: { id: poemId },
    data: { status: "DRAFT" }
  })
  
  revalidatePath('/')
  return { success: true }
}

export async function createAnonShare({ title, fullText, customAuthorName, poemId }) {
  const session = await auth()
  const cleanTitle = title?.trim() || "Untitled"
  const cleanText = fullText?.trim() || ""
  const cleanAuthor = customAuthorName?.trim() || "Anonymous"
  const excerpt = cleanText.split("\n").slice(0, 2).join("\n")

  if (poemId) {
    const existing = await prisma.poem.findUnique({ where: { id: poemId } })
    if (existing && (await canModifyAnonShare(existing, session))) {
      const updated = await prisma.poem.update({
        where: { id: poemId },
        data: {
          title: cleanTitle,
          excerpt,
          fullText: cleanText,
          customAuthorName: cleanAuthor,
        }
      })
      revalidatePath(`/export/${updated.id}`)
      revalidatePath(`/poem/${updated.id}`)
      return { poemId: updated.id, updated: true }
    }
  }

  let authorId = session?.user?.id

  if (!authorId) {
    let guestUser = await prisma.user.findFirst({ where: { username: "guest" } })
    if (!guestUser) {
      guestUser = await prisma.user.create({
        data: {
          username: "guest",
          name: "Guest",
          email: "guest@verse.app",
        }
      })
    }
    authorId = guestUser.id
  }

  const poem = await prisma.poem.create({
    data: {
      title: cleanTitle,
      excerpt,
      fullText: cleanText,
      status: "ANON_SHARE",
      isPrivate: false,
      customAuthorName: cleanAuthor,
      authorId
    }
  })

  await recordOwnedAnonShareId(poem.id)
  return { poemId: poem.id, updated: false }
}

export async function updateAnonShare(poemId, { title, fullText, customAuthorName }) {
  if (!poemId) return { error: "Poem ID is required" }

  const session = await auth()
  const existing = await prisma.poem.findUnique({ where: { id: poemId } })
  if (!existing || !(await canModifyAnonShare(existing, session))) {
    return { error: "Unauthorized" }
  }

  const cleanTitle = title?.trim() || "Untitled"
  const cleanText = fullText?.trim() || ""
  const cleanAuthor = customAuthorName?.trim() || "Anonymous"
  const excerpt = cleanText.split("\n").slice(0, 2).join("\n")

  const updated = await prisma.poem.update({
    where: { id: poemId },
    data: {
      title: cleanTitle,
      excerpt,
      fullText: cleanText,
      customAuthorName: cleanAuthor,
    }
  })

  revalidatePath(`/export/${updated.id}`)
  revalidatePath(`/poem/${updated.id}`)
  return { poemId: updated.id, updated: true }
}

export async function getEditableAnonShare(poemId) {
  if (!poemId) return { error: "Poem ID is required" }
  const session = await auth()
  const poem = await prisma.poem.findUnique({
    where: { id: poemId },
    select: {
      id: true,
      title: true,
      fullText: true,
      customAuthorName: true,
      status: true,
      authorId: true,
    }
  })
  if (!poem || !(await canModifyAnonShare(poem, session))) {
    return { error: "Unauthorized" }
  }
  return {
    poem: {
      id: poem.id,
      title: poem.title,
      fullText: poem.fullText,
      customAuthorName: poem.customAuthorName === "Anonymous" ? "" : (poem.customAuthorName || ""),
    }
  }
}

export async function claimAnonShare(poemId) {
  const session = await auth()
  if (!session?.user) {
    return { error: "Unauthorized" }
  }

  const poem = await prisma.poem.findUnique({ where: { id: poemId } })
  if (!poem || poem.authorId !== session.user.id) {
    return { error: "Unauthorized" }
  }

  if (poem.status !== "ANON_SHARE") {
    return { error: "Poem is not an anonymous share." }
  }

  await prisma.poem.update({
    where: { id: poemId },
    data: { status: "PUBLISHED" }
  })

  revalidatePath(`/poem/${poemId}`)
  revalidatePath('/')
  return { success: true }
}

export async function searchPoems(query) {

  const q = query.trim()
  if (!q) return { poems: [] }

  const poems = await prisma.poem.findMany({
    where: {
      status: "PUBLISHED",
      isPrivate: false,
      OR: [
        { title: { contains: q } },
        { author: { name: { contains: q } } }
      ]
    },
    select: { id: true, title: true, status: true, images: true, author: { select: { name: true } } },
    take: 10
  })

  return { poems }
}

export async function getPaginatedPoems({ cursor, limit = 6, activeTag = "all" } = {}) {
  const session = await auth()
  const userId = session?.user?.id

  const where = {
    status: "PUBLISHED",
    featured: false,
    ...(userId
      ? {
          OR: [
            { isPrivate: false },
            { authorId: userId }
          ]
        }
      : { isPrivate: false })
  }

  if (activeTag === "following") {
    if (!userId) {
      return { poems: [], nextCursor: null }
    }
    where.author = {
      followers: {
        some: {
          followerId: userId
        }
      }
    }
  } else if (activeTag !== "all") {
    where.tags = {
      some: {
        name: activeTag
      }
    }
  }

  const queryOptions = {
    where,
    take: limit + 1,
    orderBy: {
      createdAt: 'desc'
    },
    include: {
      author: true,
      tags: true,
      images: true,
      _count: {
        select: { likes: true }
      }
    }
  }

  if (cursor) {
    queryOptions.cursor = { id: cursor }
    queryOptions.skip = 1
  }

  const poems = await prisma.poem.findMany(queryOptions)

  let nextCursor = null
  if (poems.length > limit) {
    const nextItem = poems.pop()
    nextCursor = nextItem.id
  }

  return {
    poems: JSON.parse(JSON.stringify(poems)),
    nextCursor
  }
}

