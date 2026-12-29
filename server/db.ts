import fs from "fs"
import path from "path"
import type { Db } from "./types.ts"

export const DATA_DIR = path.join(import.meta.dirname, "data")
export const UPLOADS_DIR = path.join(import.meta.dirname, "uploads")
const DB_FILE = path.join(DATA_DIR, "db.json")

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR)
}
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR)
}

const EMPTY_DB = (): Db => ({ users: [], tokens: {}, conversations: [], messages: [] })

export const loadDb = (): Db => {
  if (!fs.existsSync(DB_FILE)) {
    return EMPTY_DB()
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as Db
}

export const saveDb = (db: Db): void => {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2))
}
