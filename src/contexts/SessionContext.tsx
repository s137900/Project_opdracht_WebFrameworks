import { createContext, ReactNode, useContext, useEffect, useState } from "react"
import { clearSession, loadSession, saveSession, StoredSession } from "../lib/storage"
import { User } from "../lib/types"

interface SessionContextValue {
  token: string | null
  user: User | null
  loading: boolean
  signIn: (session: StoredSession) => Promise<void>
  signOut: () => Promise<void>
  updateUser: (user: User) => Promise<void>
}

const SessionContext = createContext<SessionContextValue | null>(null)

export const SessionProvider = ({ children }: { children: ReactNode }) => {

  const [token, setToken]     = useState<string | null>(null)
  const [user, setUser]       = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  useEffect(() => {
    const restoreSession = async () => {
      const session = await loadSession()
      if (session) {
        setToken(session.token)
        setUser(session.user)
      }
      setLoading(false)
    }
    restoreSession()
  }, [])

  const signIn = async (session: StoredSession) => {
    await saveSession(session)
    setToken(session.token)
    setUser(session.user)
  }

  const signOut = async () => {
    await clearSession()
    setToken(null)
    setUser(null)
  }

  const updateUser = async (updated: User) => {
    setUser(updated)
    if (token) {
      await saveSession({ token, user: updated })
    }
  }

  return (
    <SessionContext.Provider value={{ token, user, loading, signIn, signOut, updateUser }}>
      {children}
    </SessionContext.Provider>
  )
}

export const useSession = () => {
  const context = useContext(SessionContext)
  if (!context) {
    throw new Error("useSession moet binnen SessionProvider gebruikt worden")
  }
  return context
}
