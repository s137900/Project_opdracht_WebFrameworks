import AsyncStorage from "@react-native-async-storage/async-storage"
import { User } from "./types"

const SESSION_KEY = "session"
const DARK_MODE_KEY = "darkMode"

export interface StoredSession {
  token: string
  user: User
}

export const saveSession = async (session: StoredSession) => {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export const clearSession = async () => {
  await AsyncStorage.removeItem(SESSION_KEY)
}

export const loadSession = async (): Promise<StoredSession | null> => {
  const value = await AsyncStorage.getItem(SESSION_KEY)
  if (!value) {
    return null
  }
  try {
    return JSON.parse(value) as StoredSession
  } catch {
    return null
  }
}

export const saveDarkMode = async (value: boolean) => {
  await AsyncStorage.setItem(DARK_MODE_KEY, JSON.stringify(value))
}

export const loadDarkMode = async (): Promise<boolean> => {
  const value = await AsyncStorage.getItem(DARK_MODE_KEY)
  return value === "true"
}
