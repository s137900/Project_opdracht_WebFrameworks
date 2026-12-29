import fs from "fs"
import path from "path"
import { UPLOADS_DIR } from "./db.ts"
import type { DbUser, PublicUser } from "./types.ts"

export const publicUser = (user: DbUser): PublicUser => ({
  id: user.id,
  name: user.name,
  username: user.username,
  avatarUrl: user.avatarUrl ?? null,
})

export const saveBase64File = (
  data: string,
  originalName: string
): { filename: string; size: number } => {
  const ext = path.extname(originalName)
  const filename = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`
  const buffer = Buffer.from(data, "base64")
  fs.writeFileSync(path.join(UPLOADS_DIR, filename), buffer)
  return { filename, size: buffer.length }
}
