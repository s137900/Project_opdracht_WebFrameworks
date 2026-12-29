import { Router } from "express"
import crypto from "crypto"
import { loadDb, saveDb } from "../db.ts"
import { hashPassword, verifyPassword } from "../auth.ts"
import { publicUser } from "../helpers.ts"
import type { AuthResult, DbUser } from "../types.ts"

const router = Router()

router.post("/register", (req, res): void => {
  const { name, username, password } = req.body ?? {}
  if (!name || !username || !password) {
    res.status(400).json({ error: "Vul alle velden in" })
    return
  }
  const db = loadDb()
  const lower: string = username.toLowerCase()
  if (db.users.some((u) => u.username === lower)) {
    res.status(409).json({ error: "Deze gebruikersnaam bestaat al" })
    return
  }
  const user: DbUser = {
    id: crypto.randomUUID(),
    name,
    username: lower,
    passwordHash: hashPassword(password),
  }
  db.users.push(user)
  const token = crypto.randomUUID()
  db.tokens[token] = user.id
  saveDb(db)
  res.json({ token, user: publicUser(user) } satisfies AuthResult)
})

router.post("/login", (req, res): void => {
  const { username, password } = req.body ?? {}
  if (!username || !password) {
    res.status(400).json({ error: "Vul alle velden in" })
    return
  }
  const db = loadDb()
  const user = db.users.find((u) => u.username === username.toLowerCase())
  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: "Ongeldige gebruikersnaam of wachtwoord" })
    return
  }
  const token = crypto.randomUUID()
  db.tokens[token] = user.id
  saveDb(db)
  res.json({ token, user: publicUser(user) } satisfies AuthResult)
})

export default router
