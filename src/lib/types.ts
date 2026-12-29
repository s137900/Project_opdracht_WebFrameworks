export const rowToMessage = (row: MessageRow): Message => ({
  id: row.id,
  senderId: row.sender_id,
  kind: row.kind === "file" ? "file" : "text",
  text: row.text ?? undefined,
  fileUrl: row.file_url ?? undefined,
  fileName: row.file_name ?? undefined,
  fileSize: row.file_size ?? undefined,
  createdAt: row.created_at,
})

export const getFileExtension = (message: Message) => {
  const name = message.fileUrl ?? message.fileName ?? ""
  const dot = name.lastIndexOf(".")
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase()
}

export type MessageRow = {
  id: string
  sender_id: string
  kind: string
  text: string | null
  file_url: string | null
  file_name: string | null
  file_size: string | null
  created_at: string
}

export type User = {
  id: string
  name: string
  username: string
  avatarUrl: string | null
}

export type ConversationSummary = {
  id: string
  user: User
  lastMessage: string
  lastMessageAt: string
  unread: number
}

export type Message = {
  id: string
  senderId: string
  kind: "text" | "file"
  text?: string
  fileUrl?: string
  fileName?: string
  fileSize?: string
  createdAt: string
}
