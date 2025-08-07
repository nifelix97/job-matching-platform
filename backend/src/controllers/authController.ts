import crypto from "crypto"
import type { Request, Response } from "express"
import jwt from "jsonwebtoken"
import type { AuthRequest } from "../middleware/auth"
import User from "../models/User"

const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || "your-secret-key", {
    expiresIn: "7d",
  })
}

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firstName, lastName, email, password, role, phone, location } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      res.status(400).json({
        success: false,
        message: "User with this email already exists",
      })
      return
    }

    // Create new user
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      role,
      phone,
      location,
    })

    await user.save()

    // Generate token
    const token = generateToken((user._id as string).toString())

    // Remove password from response
    const userResponse = user.toObject()
    delete (userResponse as any).password

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: userResponse,
    })
  } catch (error) {
    console.error("Registration error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body

    // Find user by email
    const user = await User.findOne({ email })
    if (!user) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
      return
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      })
      return
    }

    // Generate token
    const token = generateToken((user._id as string).toString())

    // Remove password from response
    const userResponse = user.toObject()
    delete (userResponse as any).password

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: userResponse,
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const getProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId).select("-password")
    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    res.json({
      success: true,
      user,
    })
  } catch (error) {
    console.error("Get profile error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body

    const user = await User.findOne({ email })
    if (!user) {
      // Don't reveal if user exists or not for security
      res.json({
        success: true,
        message: "If an account with that email exists, we've sent you a password reset link.",
      })
      return
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString("hex")
    const resetTokenHash = crypto.createHash("sha256").update(resetToken).digest("hex")

    // Set reset token and expiry (10 minutes)
    user.passwordResetToken = resetTokenHash
    user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000)
    await user.save()

    try {
      // Send password reset email
      const { emailService } = await import("../services/emailService")
      await emailService.sendPasswordResetEmail(email, resetToken)
      
      console.log(`Password reset email sent to ${email}`)
      
      res.json({
        success: true,
        message: "If an account with that email exists, we've sent you a password reset link.",
      })
    } catch (emailError) {
      console.error("Failed to send reset email:", emailError)
      
      // Clear the reset token if email fails
      user.passwordResetToken = undefined
      user.passwordResetExpires = undefined
      await user.save()
      
      // In development, still provide the token for testing
      if (process.env.NODE_ENV === "development") {
        console.log(`Email failed, but here's the reset token for testing: ${resetToken}`)
        
        res.json({
          success: true,
          message: "If an account with that email exists, we've sent you a password reset link.",
          resetToken: resetToken, // Only for development testing
        })
      } else {
        res.status(500).json({
          success: false,
          message: "Failed to send reset email. Please try again later.",
        })
      }
    }
  } catch (error) {
    console.error("Forgot password error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, password } = req.body

    if (!token || !password) {
      res.status(400).json({
        success: false,
        message: "Token and password are required",
      })
      return
    }

    // Hash the token to compare with stored token
    const resetTokenHash = crypto.createHash("sha256").update(token).digest("hex")

    // Find user with matching token and check if token hasn't expired
    const user = await User.findOne({
      passwordResetToken: resetTokenHash,
      passwordResetExpires: { $gt: new Date() },
    })

    if (!user) {
      res.status(400).json({
        success: false,
        message: "Invalid or expired reset token",
      })
      return
    }

    // Update password and clear reset token fields
    user.password = password
    user.passwordResetToken = undefined
    user.passwordResetExpires = undefined
    await user.save()

    res.json({
      success: true,
      message: "Password reset successfully",
    })
  } catch (error) {
    console.error("Reset password error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}
