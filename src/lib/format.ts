
export const formatTime = (iso: string) => {
  const date = new Date(iso)
  const now = new Date()
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" })
  }
  return date.toLocaleDateString("nl-BE", { day: "2-digit", month: "2-digit" })
}

export const formatFileSize = (bytes: number) => {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} kB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`
}
