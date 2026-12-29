import { Stack } from "expo-router"
import { StyleSheet } from "react-native"
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context"
import Footer from "../components/Footer"
import { SessionProvider } from "../contexts/SessionContext"
import { SettingsProvider, useSettings } from "../contexts/SettingsContext"

const RootLayout = () => {
  return (
    <SafeAreaProvider>
      <SessionProvider>
        <SettingsProvider>
          <RootComponent />
        </SettingsProvider>
      </SessionProvider>
    </SafeAreaProvider>
  )
}

const RootComponent = () => {
  const { colors } = useSettings()
  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["left", "right", "bottom"]}
    >
      <Stack>
        <Stack.Screen name="index" options={{ title: "Gesprekken" }} />
        <Stack.Screen name="login" options={{ title: "Inloggen", headerShown: false }} />
        <Stack.Screen name="nieuwgesprek" options={{ title: "Nieuw gesprek" }} />
        <Stack.Screen name="settings" options={{ title: "Instellingen" }} />
        <Stack.Screen name="chat/[id]" options={{ title: "Chat" }} />
      </Stack>
      <Footer />
    </SafeAreaView>
  )
}

export default RootLayout

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})
