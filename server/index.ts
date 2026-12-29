import express from "express"
import authRouter from "./routes/auth.ts"
import conversationsRouter from "./routes/conversations.ts"
import filesRouter from "./routes/files.ts"
import usersRouter from "./routes/users.ts"
import { UPLOADS_DIR } from "./db.ts"

const app = express()
const PORT = 3000

app.use(express.json({ limit: "15mb" }))

app.use("/uploads", express.static(UPLOADS_DIR))

app.use("/api", authRouter)
app.use("/api", usersRouter)
app.use("/api", conversationsRouter)
app.use("/api", filesRouter)

app.listen(PORT, () => {
  console.log(`CheeseChat server draait op http://localhost:${PORT}`)
})
