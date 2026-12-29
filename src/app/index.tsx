import { router, Stack, useFocusEffect } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native"
import Avatar from "../components/Avatar"
import ConversationItem from "../components/ConversationItem"
import { useSession } from "../contexts/SessionContext"
import { useSettings } from "../contexts/SettingsContext"
import { getConversations } from "../lib/api"
import { ConversationSummary } from "../lib/types"

const Gesprekken = () => {
  const { colors } = useSettings()
  const { token, user, loading } = useSession()
  const [conversations, setConversations] = useState<ConversationSummary[]>([])

  useEffect(() => {
    if (!loading && !token) {
      router.replace("/login")
    }
  }, [loading, token])

  const fetchConversations = useCallback(async () => {
    if (!token) {
      return
    }
    try {
      const result = await getConversations(token)
      setConversations(result.conversations)
    } catch (error) {
      Alert.alert("Fout", error instanceof Error ? error.message : "Kan gesprekken niet laden")
    }
  }, [token])

  useFocusEffect(
    useCallback(() => {
      fetchConversations()
    }, [fetchConversations])
  )

  if (!token) {
    return null
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen
        options={{
          headerStyle: { backgroundColor: colors.headerBg },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: { fontWeight: "bold" },
          headerRight: () => (
            <View style={styles.headerButtons}>
              <Pressable onPress={() => router.push("/settings")}>
                {user && <Avatar user={user} size={32} />}
              </Pressable>
              <Pressable
                style={({ pressed }) => [
                  styles.plusButton,
                  { backgroundColor: colors.primary },
                  pressed && styles.pressed,
                ]}
                onPress={() => router.push("/nieuwgesprek")}
              >
                <Text style={styles.plusText}>+</Text>
              </Pressable>
            </View>
          ),
        }}
      />
      <FlatList
        style={styles.list}
        data={conversations}
        keyExtractor={(conversation) => conversation.id}
        renderItem={({ item }) => (
          <ConversationItem
            conversation={item}
            onPress={(conversationId) =>
              router.push({
                pathname: `/chat/${conversationId}`,
                params: { name: item.user.name },
              })
            }
          />
        )}
      />
    </View>
  )
}

export default Gesprekken

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  headerButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  plusButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.85,
  },
  plusText: {
    color: "white",
    fontSize: 20,
    fontWeight: "bold",
    lineHeight: 24,
  },
})
