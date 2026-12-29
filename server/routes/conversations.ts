import { Router } from "express"
import crypto from "crypto"
import { auth } from "../auth.ts"
import { loadDb, saveDb } from "../db.ts"
import { publicUser } from "../helpers.ts"
import type { AuthedRequest, DbMessage } from "../types.ts"

const router = Router()

router.get("/conversations", auth, (req, res): void => {
  const { user, db } = req as AuthedRequest
  const conversations = db.conversations
    .filter((c) => c.participants.includes(user.id))
    .map((c) => {
      const otherId = c.participants.find((p) => p !== user.id)
      const other = otherId ? db.users.find((u) => u.id === otherId) : undefined
      if (!other) {
        return null
      }
      const messages = db.messages
        .filter((m) => m.conversationId === c.id)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      const last = messages[messages.length - 1]
      const opened = c.lastOpened[user.id] ?? ""
      const unread = messages.filter(
        (m) => m.senderId !== user.id && m.createdAt > opened
      ).length
      return {
        id: c.id,
        user: publicUser(other),
        lastMessage: last ? (last.kind === "file" ? last.fileName : last.text) : "",
        lastMessageAt: last ? last.createdAt : "",
        unread,
      }
    })
    .filter((summary) => summary !== null)
    .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
  res.json({ conversations })
})

router.post("/conversations", auth, (req, res): void => {
  const { user, db } = req as AuthedRequest
  const { userId } = req.body ?? {}
  const other = db.users.find((u) => u.id === userId)
  if (!other) {
    res.status(404).json({ error: "Gebruiker niet gevonden" })
    return
  }
  let conversation = db.conversations.find(
    (c) =>
      c.participants.length === 2 &&
      c.participants.includes(user.id) &&
      c.participants.includes(userId)
  )
  if (!conversation) {
    conversation = {
      id: crypto.randomUUID(),
      participants: [user.id, userId],
      lastOpened: {},
    }
    db.conversations.push(conversation)
    saveDb(db)
  }
  res.json({ id: conversation.id, user: publicUser(other) })
})

router.get("/conversations/:id/messages", auth, (req, res): void => {
  const { user, db } = req as AuthedRequest
  const conversation = db.conversations.find(
    (c) => c.id === req.params.id && c.participants.includes(user.id)
  )
  if (!conversation) {
    res.status(404).json({ error: "Gesprek niet gevonden" })
    return
  }
  const since = typeof req.query.since === "string" ? req.query.since : ""
  let messages = db.messages
    .filter((m) => m.conversationId === conversation.id)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  if (since) {
    messages = messages.filter((m) => m.createdAt > since)
  }
  conversation.lastOpened[user.id] = new Date().toISOString()
  saveDb(db)
  res.json({ messages })
})

router.post("/conversations/:id/messages", auth, (req, res): void => {
  const { user, db } = req as AuthedRequest
  const conversation = db.conversations.find(
    (c) => c.id === req.params.id && c.participants.includes(user.id)
  )
  if (!conversation) {
    res.status(404).json({ error: "Gesprek niet gevonden" })
    return
  }
  const body = req.body ?? {}
  const message: DbMessage = {
    id: crypto.randomUUID(),
    conversationId: conversation.id,
    senderId: user.id,
    kind: body.kind === "file" ? "file" : "text",
    text: body.text,
    fileUrl: body.fileUrl,
    fileName: body.fileName,
    fileSize: body.fileSize,
    createdAt: new Date().toISOString(),
  }
  db.messages.push(message)
  saveDb(db)
  res.json({ message })
})

export default router
