import { Pressable, StyleSheet, Text, View } from "react-native"
import { useSettings } from "../contexts/SettingsContext"
import Avatar from "./Avatar"
import { formatTime } from "../lib/format"
import { ConversationSummary } from "../lib/types"

interface ConversationItemProps {
  conversation: ConversationSummary
  onPress: (conversationId: string) => void
}

const ConversationItem = ({ conversation, onPress }: ConversationItemProps) => {
  const { colors } = useSettings()
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        { borderBottomColor: colors.pressed },
        pressed && { backgroundColor: colors.pressed },
      ]}
      onPress={() => onPress(conversation.id)}
    >
      <Avatar user={conversation.user} size={44} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.textPrimary }]}>
          {conversation.user.name}
        </Text>
        <Text style={[styles.lastMessage, { color: colors.textSecondary }]} numberOfLines={1}>
          {conversation.lastMessage}
        </Text>
      </View>
      <View style={styles.meta}>
        <Text style={[styles.time, { color: colors.textSecondary }]}>
          {formatTime(conversation.lastMessageAt)}
        </Text>
        {conversation.unread > 0 && (
          <View style={[styles.badge, { backgroundColor: colors.primaryDark }]}>
            <Text style={styles.badgeText}>{conversation.unread}</Text>
          </View>
        )}
      </View>
    </Pressable>
  )
}

export default ConversationItem

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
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
  lastMessage: {
    fontSize: 14,
    marginTop: 2,
  },
  meta: {
    alignItems: "flex-end",
    marginLeft: 8,
  },
  time: {
    fontSize: 12,
  },
  badge: {
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  badgeText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
})
