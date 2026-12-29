import { File } from "expo-file-system"
import { API_BASE_URL } from "./config"
import { ConversationSummary, Message, User } from "./types"

interface FilePart {
  uri: string
  name: string
}

interface UploadedFile {
  url: string
  name: string
  size: number
}

interface AuthResult {
  token: string
  user: User
}

const request = async (path: string, body?: unknown, token?: string) => {
  const method = body ? "POST" : "GET"

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: {
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  })

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error ?? "Er ging iets mis")
  }
  return data
}

const upload = async (path: string, file: FilePart, token: string) => {
  const source = new File(file.uri)
  const data = await source.base64()
  return request(path, { data, name: file.name }, token)
}

export function register(name: string, username: string, password: string): Promise<AuthResult> {
  return request("/api/register", { name, username, password })
}

export function login(username: string, password: string): Promise<AuthResult> {
  return request("/api/login", { username, password })
}

export function getUsers(token: string): Promise<{ users: User[] }> {
  return request("/api/users", undefined, token)
}

export function getConversations(token: string): Promise<{ conversations: ConversationSummary[] }> {
  return request("/api/conversations", undefined, token)
}

export function createConversation(userId: string, token: string): Promise<{ id: string, user: User }> {
  return request("/api/conversations", { userId }, token)
}

export function getMessages(conversationId: string, since: string, token: string): Promise<{ messages: Message[] }> {
  const query = since ? `?since=${encodeURIComponent(since)}` : ""
  return request(`/api/conversations/${conversationId}/messages${query}`, undefined, token)
}

export function sendTextMessage(conversationId: string, text: string, token: string): Promise<{ message: Message }> {
  return request(`/api/conversations/${conversationId}/messages`, { kind: "text", text }, token)
}

export function sendFileMessage(
  conversationId: string,
  file: { url: string, name: string, size: string },
  token: string
): Promise<{ message: Message }> {
  return request(
    `/api/conversations/${conversationId}/messages`,
    {
      kind: "file",
      fileUrl: file.url,
      fileName: file.name,
      fileSize: file.size,
    },
    token
  )
}

export function uploadFile(file: FilePart, token: string): Promise<UploadedFile> {
  return upload("/api/files", file, token)
}

export function uploadAvatar(file: FilePart, token: string): Promise<{ user: User }> {
  return upload("/api/profile/avatar", file, token)
}
