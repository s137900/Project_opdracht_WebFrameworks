import * as ImagePicker from "expo-image-picker"
import { router, Stack } from "expo-router"
import { useEffect, useState } from "react"
import { Alert, Pressable, StyleSheet, Switch, Text, View } from "react-native"
import Avatar from "../components/Avatar"
import { useSession } from "../contexts/SessionContext"
import { useSettings } from "../contexts/SettingsContext"
import { uploadAvatar } from "../lib/api"

const Settings = () => {
  const { colors } = useSettings()
  const { token, user, loading, signOut, updateUser } = useSession()
  const { darkMode, setDarkMode } = useSettings()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!loading && !token) {
      router.replace("/login")
    }
  }, [loading, token])

  const changeAvatar = async () => {
    if (!token) {
      return
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      Alert.alert(
        "Toegang geweigerd",
        "Zonder toegang tot je foto's kan je geen profielfoto kiezen. Je kan de app verder wel gebruiken."
      )
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.5,
    })
    if (result.canceled || result.assets.length === 0) {
      return
    }
    const asset = result.assets[0]
    setBusy(true)
    try {
      const response = await uploadAvatar(
        { uri: asset.uri, name: asset.fileName ?? "avatar.jpg" },
        token
      )
      await updateUser(response.user)
    } catch (error) {
      Alert.alert("Fout", error instanceof Error ? error.message : "Uploaden mislukt")
    } finally {
      setBusy(false)
    }
  }

  if (!token || !user) {
    return null
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: colors.headerBg },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: "bold" },
        }}
      />
      <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
        <Avatar user={user} size={56} />
        <View style={styles.profileInfo}>
          <Text style={[styles.name, { color: colors.textPrimary }]}>{user.name}</Text>
          <Text style={[styles.username, { color: colors.textSecondary }]}>{user.username}</Text>
        </View>
      </View>
      <Pressable style={({ pressed }) => [pressed && styles.pressed]} onPress={changeAvatar} disabled={busy}>
        <Text style={[styles.changeAvatar, { color: colors.primary }]}>
          {busy ? "Uploaden..." : "Profielfoto wijzigen"}
        </Text>
      </Pressable>
      <View style={styles.row}>
        <Text style={[styles.rowLabel, { color: colors.textPrimary }]}>Donkere modus</Text>
        <Switch value={darkMode} onValueChange={setDarkMode} />
      </View>
      <Pressable
        style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
        onPress={async () => {
          await signOut()
          router.replace("/login")
        }}
      >
        <Text style={[styles.logoutText, { color: colors.textPrimary }]}>Uitloggen</Text>
      </Pressable>
    </View>
  )
}

export default Settings

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  profileInfo: {
    marginLeft: 14,
  },
  name: {
    fontSize: 17,
    fontWeight: "bold",
  },
  username: {
    fontSize: 14,
    marginTop: 2,
  },
  changeAvatar: {
    fontWeight: "bold",
    fontSize: 14,
    alignSelf: "flex-start",
    marginTop: 10,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    marginTop: 8,
  },
  rowLabel: {
    fontSize: 16,
  },
  logoutButton: {
    alignItems: "center",
    paddingVertical: 16,
    marginTop: 20,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.7,
  },
})
