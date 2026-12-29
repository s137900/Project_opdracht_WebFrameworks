import { createContext, ReactNode, useContext, useEffect, useState } from "react"
import { loadDarkMode, saveDarkMode } from "../lib/storage"
import { DARK_COLORS, LIGHT_COLORS, ThemeColors } from "../lib/theme"

interface SettingsContextValue {
  darkMode: boolean
  colors: ThemeColors
  setDarkMode: (value: boolean) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export const SettingsProvider = ({ children }: { children: ReactNode }) => {
  const [darkMode, setDarkModeState] = useState<boolean>(false)

  useEffect(() => {
    const restoreDarkMode = async () => {
      setDarkModeState(await loadDarkMode())
    }
    restoreDarkMode()
  }, [])

  const setDarkMode = (value: boolean) => {
    setDarkModeState(value)
    saveDarkMode(value)
  }

  const colors = darkMode ? DARK_COLORS : LIGHT_COLORS

  return (
    <SettingsContext.Provider value={{ darkMode, colors, setDarkMode }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error("useSettings moet binnen SettingsProvider gebruikt worden")
  }
  return context
}
