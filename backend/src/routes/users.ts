import express from "express"
import { updateProfile, setupProfile, setupEmployerProfile } from "../controllers/userController"
import { auth } from "../middleware/auth"

const router = express.Router()

// Update user profile
router.put("/profile", auth, updateProfile)

// Setup job seeker profile
router.post("/profile/setup", auth, setupProfile)

// Setup employer profile
router.post("/employer/profile/setup", auth, setupEmployerProfile)

export default router
