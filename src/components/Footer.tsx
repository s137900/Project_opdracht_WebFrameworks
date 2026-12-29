import { StyleSheet, Text, View } from "react-native"
import { useSettings } from "../contexts/SettingsContext"

const Footer = () => {
  const { colors } = useSettings()
  return (
    <View style={styles.footer}>
      <Text style={[styles.text, { color: colors.footer }]}>Cheesecake Inc.</Text>
    </View>
  )
}

export default Footer

const styles = StyleSheet.create({
  footer: {
    paddingVertical: 8,
    alignItems: "center",
  },
  text: {
    fontSize: 12,
  },
})
