import { Pressable, StyleSheet, Text, View } from "react-native"
import { useSettings } from "../contexts/SettingsContext"
import Avatar from "./Avatar"
import { User } from "../lib/types"

interface UserItemProps {
  user: User
  onPress: (userId: string) => void
}

const UserItem = ({ user, onPress }: UserItemProps) => {
  const { colors } = useSettings()
  return (
    <View style={[styles.container, { borderBottomColor: colors.pressed }]}>
      <Avatar user={user} size={44} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.textPrimary }]}>{user.name}</Text>
        <Text style={[styles.username, { color: colors.textSecondary }]}>{user.username}</Text>
      </View>
      <Pressable
        style={({ pressed }) => [
          styles.chatButton,
          { borderColor: colors.primary },
          pressed && styles.pressed,
        ]}
        onPress={() => onPress(user.id)}
      >
        <Text style={[styles.chatButtonText, { color: colors.primary }]}>chat</Text>
      </Pressable>
    </View>
  )
}

export default UserItem

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  info: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
  },
  username: {
    fontSize: 13,
    marginTop: 2,
  },
  chatButton: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  chatButtonText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  pressed: {
    opacity: 0.7,
  },
})
