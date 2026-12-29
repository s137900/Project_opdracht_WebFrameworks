import { Image, StyleSheet, Text, View } from "react-native"
import { useSettings } from "../contexts/SettingsContext"
import { fileUrl } from "../lib/config"
import { User } from "../lib/types"

interface AvatarProps {
  user: User
  size: number
}

const Avatar = ({ user, size }: AvatarProps) => {

  const { colors } = useSettings()

  if (user.avatarUrl) {
    return (
      <Image
        source={{ uri: fileUrl(user.avatarUrl) }}
        style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
      />
    )
  }
  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primary },
      ]}
    >
      <Text style={[styles.initial, { fontSize: size * 0.4 }]}>{user.name.charAt(0)}</Text>
    </View>
  )
}

export default Avatar

const styles = StyleSheet.create({
  image: {
    resizeMode: "cover",
  },
  fallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  initial: {
    color: "white",
    fontWeight: "bold",
  },
})
