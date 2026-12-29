import Constants from "expo-constants"

const host = "192.168.0.198"

export const API_BASE_URL = `http://${host}:3000`

export const fileUrl = (path: string) => `${API_BASE_URL}${path}`
