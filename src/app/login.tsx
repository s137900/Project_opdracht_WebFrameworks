import { router, Stack } from "expo-router"
import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  AutoCapitalize,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useSession } from "../contexts/SessionContext"
import { useSettings } from "../contexts/SettingsContext"
import { login, register } from "../lib/api"
import { ThemeColors } from "../lib/theme"

const Login = () => {
  const { colors } = useSettings()
  const { token, loading, signIn } = useSession()
  const [isRegistering, setIsRegistering] = useState(false)
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!loading && token) {
      router.replace("/")
    }
  }, [loading, token])

  const submit = async () => {
    if (!username.trim() || !password.trim() || (isRegistering && !name.trim())) {
      Alert.alert("Vul alle velden in")
      return
    }
    setBusy(true)
    try {
      const result = isRegistering
        ? await register(name.trim(), username.trim(), password)
        : await login(username.trim(), password)
      await signIn({ token: result.token, user: result.user })
      router.replace("/")
    } catch (error) {
      Alert.alert("Fout", error instanceof Error ? error.message : "Er ging iets mis")
    } finally {
      setBusy(false)
    }
  }

  function createLogin_textinput(placeholder:string, value:string, secureTextEntry:boolean, onchangeText:((text: string) => unknown)) {
    return (<TextInput
      style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
      placeholder={placeholder}
      placeholderTextColor={colors.textSecondary}
      value={value}
      onChangeText={onchangeText}
      secureTextEntry={secureTextEntry}
    />)
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <Stack.Screen options={{ headerShown: false }} />
      <KeyboardAvoidingView style={styles.inner} behavior="padding">
        <View style={[styles.logo, { backgroundColor: colors.primary }]}>
          <Text style={styles.logoText}>C</Text>
        </View>
        <Text style={[styles.title, { color: colors.textPrimary }]}>CheeseChat</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Chat simpel met elkaar
        </Text>
        {isRegistering ? createLogin_textinput("Naam", name, false, setName) : null}
        {createLogin_textinput("Gebruikersnaam", username, false, setUsername)}
        {createLogin_textinput("Wachtwoord", password, true, setPassword)}
        <Pressable style={({ pressed }) => [styles.primaryButton, { backgroundColor: colors.primary }, (pressed || busy) && styles.pressed]}
         onPress={submit} disabled={busy}>
          {busy ? (<ActivityIndicator color="white" />) :
            (<Text style={styles.primaryButtonText}>
              {isRegistering ? "Registreren" : "Inloggen"}
            </Text>)
          }
        </Pressable>
        <View style={[styles.divider, { backgroundColor: colors.pressed }]} />
        <Pressable onPress={() => setIsRegistering(!isRegistering)}>
          <Text style={[styles.switchLabel, { color: colors.textSecondary }]}>
            {isRegistering ? "Al een account?" : "Nog geen account?"}
          </Text>
          <Text style={[styles.switchLink, { color: colors.primary }]}>
            {isRegistering ? "Inloggen" : "Registreren"}
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export default Login

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  logoText: {
    color: "white",
    fontSize: 34,
    fontWeight: "bold",
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 36,
  },
  input: {
    width: "100%",
    borderRadius: 10,
    borderWidth: 1,
    padding: 14,
    fontSize: 16,
    marginBottom: 14,
  },
  primaryButton: {
    width: "100%",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
    marginTop: 4,
    minHeight: 50,
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.85,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
  divider: {
    width: "100%",
    height: 1,
    marginVertical: 24,
  },
  switchLabel: {
    fontSize: 14,
    textAlign: "center",
  },
  switchLink: {
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 4,
  }
})
