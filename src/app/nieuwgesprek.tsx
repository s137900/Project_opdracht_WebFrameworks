import { router, useFocusEffect } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { Alert, FlatList, StyleSheet, TextInput, View } from "react-native"
import UserItem from "../components/UserItem"
import { useSession } from "../contexts/SessionContext"
import { useSettings } from "../contexts/SettingsContext"
import { createConversation, getUsers } from "../lib/api"
import { User } from "../lib/types"

const NieuwGesprek = () => {
  const { colors } = useSettings()
  const { token } = useSession()
  const [users, setUsers] = useState<User[]>([])
  const [query, setQuery] = useState("")

  useEffect(() => {
    if (!token) {
      router.replace("/login")
    }
  }, [token])

  useFocusEffect(
    useCallback(() => {
      const fetchUsers = async () => {
        if (!token) {
          return
        }
        try {
          const result = await getUsers(token)
          setUsers(result.users)
        } catch (error) {
          Alert.alert("Fout", error instanceof Error ? error.message : "Kan gebruikers niet laden")
        }
      }
      fetchUsers()
    }, [token])
  )

  const openChatWithUser = async (userId: string) => {
    if (!token) {
      return
    }
    try {
      const conversation = await createConversation(userId, token)
      router.replace({
        pathname: `/chat/${conversation.id}`,
        params: { name: conversation.user.name },
      })
    } catch (error) {
      Alert.alert("Fout", error instanceof Error ? error.message : "Kan gesprek niet openen")
    }
  }

  if (!token) {
    return null
  }

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(query.toLowerCase()) ||
      user.username.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <TextInput
        style={[styles.searchInput, { borderColor: colors.border, color: colors.textPrimary }]}
        placeholder="Zoek een gebruiker..."
        placeholderTextColor={colors.textSecondary}
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
      />
      <FlatList
        style={styles.list}
        data={filteredUsers}
        keyExtractor={(user) => user.id}
        renderItem={({ item }) => (
          <UserItem user={item} onPress={(userId) => openChatWithUser(userId)} />
        )}
      />
    </View>
  )
}

export default NieuwGesprek

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchInput: {
    borderRadius: 10,
    borderWidth: 1,
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 12,
    fontSize: 15,
  },
  list: {
    flex: 1,
  },
})
