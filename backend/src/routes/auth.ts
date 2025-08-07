import express from "express"
import { body } from "express-validator"
import { forgotPassword, getProfile, login, register, resetPassword } from "../controllers/authController"
import { auth } from "../middleware/auth"
import { validate } from "../middleware/validate"

const router = express.Router()

// Register
router.post(
  "/register",
  [
    body("firstName").trim().notEmpty().withMessage("First name is required"),
    body("lastName").trim().notEmpty().withMessage("Last name is required"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    body("role").isIn(["jobseeker", "employer"]).withMessage("Role must be jobseeker or employer"),
    validate,
  ],
  register,
)

// Login
router.post(
  "/login",
  [
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
    validate,
  ],
  login,
)

// Get current user profile
router.get("/profile", auth, getProfile)

// Forgot password
router.post(
  "/forgot-password",
  [
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    validate,
  ],
  forgotPassword,
)

// Reset password
router.post(
  "/reset-password",
  [
    body("token").notEmpty().withMessage("Reset token is required"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
    validate,
  ],
  resetPassword,
)

export default router
