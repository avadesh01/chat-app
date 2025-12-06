import express from "express"
import { checkAuth, signup, login, updateProfile, logout } from "../controllers/Usercontroller.js"
import { protectRoute } from "../middleware/auth.js"

const userRouter = express.Router()

userRouter.post("/signup", signup)
userRouter.post("/login", login)
userRouter.post("/logout", logout)
userRouter.put("/update-profile", protectRoute, updateProfile)
userRouter.get("/check", protectRoute, checkAuth)

export default userRouter