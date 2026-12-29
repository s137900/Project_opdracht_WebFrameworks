import type { NextFunction, Request, Response } from "express"
import crypto from "crypto"
import { loadDb } from "./db.ts"
import type { Db, DbUser } from "./types.ts"

export const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex")
  const hash = crypto.scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${hash}`
}

export const verifyPassword = (password: string, stored: string): boolean => {
  const [salt, hash] = stored.split(":")
  const check = crypto.scryptSync(password, salt, 64).toString("hex")
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(check, "hex"))
}

export const auth = (req: Request, res: Response, next: NextFunction): void => {
  const header = req.headers.authorization ?? ""
  const token = header.startsWith("Bearer ") ? header.slice(7) : ""
  const db: Db = loadDb()
  const user: DbUser | undefined = db.users.find((u) => u.id === db.tokens[token])
  if (!user) {
    res.status(401).json({ error: "Niet ingelogd" })
    return
  }
  Object.assign(req, { user, db })
  next()
}
