import type { Request } from "express"

export interface DbUser {
  id: string
  name: string
  username: string
  passwordHash: string
  avatarUrl?: string
}

export interface DbMessage {
  id: string
  conversationId: string
  senderId: string
  kind: "text" | "file"
  text?: string
  fileUrl?: string
  fileName?: string
  fileSize?: string
  createdAt: string
}

export interface DbConversation {
  id: string
  participants: string[]
  lastOpened: Record<string, string>
}

export interface Db {
  users: DbUser[]
  tokens: Record<string, string>
  conversations: DbConversation[]
  messages: DbMessage[]
}

export type AuthedRequest = Request & { user: DbUser; db: Db }

export interface PublicUser {
  id: string
  name: string
  username: string
  avatarUrl: string | null
}

export interface AuthResult {
  token: string
  user: PublicUser
}
