import { Router } from "express"
import { auth } from "../auth.ts"
import { saveDb } from "../db.ts"
import { publicUser, saveBase64File } from "../helpers.ts"
import type { AuthedRequest } from "../types.ts"

const router = Router()

router.post("/files", auth, (req, res): void => {
  const { data, name } = req.body ?? {}
  if (!data || !name) {
    res.status(400).json({ error: "Geen bestand ontvangen" })
    return
  }
  const { filename, size } = saveBase64File(data, name)
  res.json({ url: `/uploads/${filename}`, name, size })
})

router.post("/profile/avatar", auth, (req, res): void => {
  const { user, db } = req as AuthedRequest
  const { data, name } = req.body ?? {}
  if (!data || !name) {
    res.status(400).json({ error: "Geen bestand ontvangen" })
    return
  }
  const { filename } = saveBase64File(data, name)
  user.avatarUrl = `/uploads/${filename}`
  saveDb(db)
  res.json({ user: publicUser(user) })
})

export default router
