import { Pressable, StyleSheet, Text, View } from "react-native"
import { useSettings } from "../contexts/SettingsContext"
import { getFileExtension, Message } from "../lib/types"

interface MessageBubbleProps {
  message: Message
  isOwn: boolean
  onOpenFile: (message: Message) => void
}

const MessageBubble = ({ message, isOwn, onOpenFile }: MessageBubbleProps) => {
  const { colors } = useSettings()
  const bubble = (
    <View
      style={[
        styles.bubble,
        isOwn ? { backgroundColor: colors.primary } : { backgroundColor: colors.receivedBubble },
      ]}
    >
      {message.kind === "file" ? (
        <View style={styles.fileRow}>
          <View style={[styles.fileIcon, { backgroundColor: colors.textPrimary }]}>
            <Text style={[styles.fileIconText, { color: colors.background }]}>
              {getFileExtension(message)}
            </Text>
          </View>
          <View style={styles.fileInfo}>
            <Text
              style={[styles.fileName, isOwn ? styles.textOwn : { color: colors.textPrimary }]}
              numberOfLines={1}
            >
              {message.fileName}
            </Text>
            <Text style={[styles.fileSize, isOwn ? styles.fileSizeOwn : { color: colors.textSecondary }]}>
              {message.fileSize}
            </Text>
          </View>
        </View>
      ) : (
        <Text style={[styles.text, isOwn ? styles.textOwn : { color: colors.textPrimary }]}>
          {message.text}
        </Text>
      )}
    </View>
  )

  if (message.kind === "file") {
    return (
      <View style={[styles.row, isOwn ? styles.rowOwn : styles.rowOther]}>
        <Pressable
          style={({ pressed }) => [styles.filePressable, pressed && styles.pressed]}
          onPress={() => onOpenFile(message)}
        >
          {bubble}
        </Pressable>
      </View>
    )
  }

  return <View style={[styles.row, isOwn ? styles.rowOwn : styles.rowOther]}>{bubble}</View>
}

export default MessageBubble

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    paddingHorizontal: 12,
    marginVertical: 3,
  },
  rowOwn: {
    justifyContent: "flex-end",
  },
  rowOther: {
    justifyContent: "flex-start",
  },
  filePressable: {
    borderRadius: 14,
  },
  pressed: {
    opacity: 0.8,
  },
  bubble: {
    maxWidth: "80%",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  text: {
    fontSize: 15,
  },
  textOwn: {
    color: "white",
  },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  fileIcon: {
    borderRadius: 6,
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  fileIconText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  fileInfo: {
    marginLeft: 8,
    flexShrink: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: "bold",
  },
  fileSize: {
    fontSize: 12,
  },
  fileSizeOwn: {
    color: "rgba(255,255,255,0.85)",
  },
})
