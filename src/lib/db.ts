import * as SQLite from "expo-sqlite"
import { Message, MessageRow, rowToMessage } from "./types"

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null

const getDb = () => {
  if (!dbPromise)
    dbPromise = init()
  return dbPromise
}

const init = async () => {
  const db = await SQLite.openDatabaseAsync("cheeschat.db")
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      conversation_id TEXT NOT NULL,
      sender_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      text TEXT,
      file_url TEXT,
      file_name TEXT,
      file_size TEXT,
      created_at TEXT NOT NULL
    );
  `)

  return db
}

export const getCachedMessages = async (conversationId: string) => {
  const db = await getDb()
  const rows = await db.getAllAsync<MessageRow>(
    `SELECT * FROM messages
      WHERE conversation_id = ?
      ORDER BY created_at DESC`,
    [conversationId]
  )
  return rows.map(rowToMessage)
}

export const saveMessages = async (conversationId: string, messages: Message[]) => {

  const db = await getDb()

  await db.withTransactionAsync(async () => {
    for (const message of messages) {
      await db.runAsync(
        `INSERT OR REPLACE INTO messages
          (id, conversation_id, sender_id, kind, text, file_url, file_name, file_size, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          message.id,
          conversationId,
          message.senderId,
          message.kind,
          message.text ?? null,
          message.fileUrl ?? null,
          message.fileName ?? null,
          message.fileSize ?? null,
          message.createdAt,
        ]
      )
    }
  })
}

export const getLatestCreatedAt = async (conversationId: string) => {
  const db = await getDb()
  const row = await db.getFirstAsync<{ latest: string | null }>(
    "SELECT MAX(created_at) AS latest FROM messages WHERE conversation_id = ?",
    [conversationId]
  )
  return row?.latest ?? ""
}
