import { Router } from "express"
import { auth } from "../auth.ts"
import { publicUser } from "../helpers.ts"
import type { AuthedRequest } from "../types.ts"

const router = Router()

router.get("/users", auth, (req, res): void => {
  const { user, db } = req as AuthedRequest
  const users = db.users.filter((u) => u.id !== user.id).map(publicUser)
  res.json({ users })
})

export default router
