import * as DocumentPicker from "expo-document-picker"
import { Stack, useLocalSearchParams } from "expo-router"
import { useHeaderHeight } from "expo-router/react-navigation"
import { useCallback, useEffect, useRef, useState } from "react"
import { Alert, FlatList, KeyboardAvoidingView, Linking, Pressable, StyleSheet, Text, TextInput, View} from "react-native"
import MessageBubble from "../../components/MessageBubble"
import { useSession } from "../../contexts/SessionContext"
import { useSettings } from "../../contexts/SettingsContext"
import { getMessages, sendFileMessage, sendTextMessage, uploadFile } from "../../lib/api"
import { fileUrl } from "../../lib/config"
import { getCachedMessages, getLatestCreatedAt, saveMessages } from "../../lib/db"
import { formatFileSize, formatTime } from "../../lib/format"
import { Message } from "../../lib/types"

const POLL_INTERVAL = 3000

const Chat = () => {
  const { colors } = useSettings()
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>()
  const headerHeight = useHeaderHeight()
  const { token, user } = useSession()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)

  const mergeMessages = useCallback(async (conversationId: string, fetched: Message[]) => {
    if (fetched.length === 0) {
      return
    }
    await saveMessages(conversationId, fetched)
    setMessages(await getCachedMessages(conversationId))
  }, [])

  useEffect(() => {
    if (!token || !id) {
      return
    }
    const load = async () => {
      setMessages(await getCachedMessages(id))
      try {
        const result = await getMessages(id, "", token)
        await mergeMessages(id, result.messages)
      } catch {
      }
    }
    load()

    const interval = setInterval(async () => {
      try {
        const since = await getLatestCreatedAt(id)
        const result = await getMessages(id, since, token)
        await mergeMessages(id, result.messages)
      } catch {
      }
    }, POLL_INTERVAL)

    return () => clearInterval(interval)
  }, [id, token, mergeMessages])

  const send = async () => {
    const text = input.trim()

    if (!text || !token || !id) {
      console.log("failed")
      return
    }
    setInput("")
    try {
      const result = await sendTextMessage(id, text, token)
      await mergeMessages(id, [result.message])
    } catch (error) {
      Alert.alert("Fout", error instanceof Error ? error.message : "Verzenden mislukt")
      setInput(text)
    }
  }

  const attachFile = async () => {
    if (!token || !id) {
      return
    }
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true })
    if (result.canceled || result.assets.length === 0) {
      return
    }
    const asset = result.assets[0]
    setBusy(true)
    try {
      const uploaded = await uploadFile({ uri: asset.uri, name: asset.name }, token)
      const message = await sendFileMessage(
        id,
        { url: uploaded.url, name: uploaded.name, size: formatFileSize(uploaded.size) },
        token
      )
      await mergeMessages(id, [message.message])
    } catch (error) {
      Alert.alert("Fout", error instanceof Error ? error.message : "Uploaden mislukt")
    } finally {
      setBusy(false)
    }
  }

  const openFile = (message: Message) => {
    if (message.fileUrl) {
      Linking.openURL(fileUrl(message.fileUrl))
    }
  }

  if (!token) {
    return null
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          title: name ?? "Chat",
          headerStyle: { backgroundColor: colors.headerBg },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: "bold" },
        }}
      />
      <KeyboardAvoidingView
        style={styles.inner}
        behavior="padding"
        keyboardVerticalOffset={headerHeight}
      >
        <FlatList
          style={styles.list}
          data={messages}
          inverted
          keyExtractor={(message) => message.id}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              isOwn={item.senderId === user?.id}
              onOpenFile={openFile}
            />
          )}
          ListHeaderComponent={
            messages.length > 0 ? (
              <Text style={[styles.listHeaderTime, { color: colors.textSecondary }]}>
                {formatTime(messages[0].createdAt)}
              </Text>
            ) : undefined
          }
          keyboardShouldPersistTaps="handled"
        />
        <View style={[styles.inputBar, { backgroundColor: colors.headerBg }]}>
          <Pressable style={({ pressed }) => [
            styles.plusButton,
            { backgroundColor: colors.primary },
            (pressed || busy) && styles.pressed,
          ]}
          onPress={attachFile}
          disabled={busy}>
            <Text style={styles.plusText}>+</Text>
          </Pressable>
          <TextInput
            style={[
              styles.input,
              { borderColor: colors.border, backgroundColor: colors.background, color: colors.textPrimary },
            ]}
            placeholder="Typ een bericht..."
            placeholderTextColor={colors.textSecondary}
            value={input}
            onChangeText={setInput}
            multiline
          />
          <Pressable
            style={({ pressed }) => [
              styles.sendButton,
              { backgroundColor: colors.primary },
              pressed && styles.pressed,
            ]}
            onPress={send}
          >
            <Text style={styles.sendText}>→</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  )
}

export default Chat

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  inner: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listHeaderTime: {
    alignSelf: "flex-end",
    fontSize: 12,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 4,
  },
  inputBar: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 10,
    gap: 8,
  },
  plusButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  plusText: {
    color: "white",
    fontSize: 22,
    fontWeight: "bold",
    lineHeight: 26,
  },
  input: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 15,
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sendText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.85,
  },
})
