import type { Response } from "express"
import User from "../models/User"
import type { AuthRequest } from "../middleware/auth"

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true },
    ).select("-password")

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      user,
    })
  } catch (error) {
    console.error("Update profile error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const setupProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        ...req.body,
        profileCompleted: true,
        updatedAt: new Date(),
      },
      { new: true, runValidators: true },
    ).select("-password")

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    res.json({
      success: true,
      message: "Profile setup completed successfully",
      user,
    })
  } catch (error) {
    console.error("Setup profile error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const setupEmployerProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        company: req.body,
        profileCompleted: true,
        updatedAt: new Date(),
      },
      { new: true, runValidators: true },
    ).select("-password")

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    res.json({
      success: true,
      message: "Company profile setup completed successfully",
      user,
    })
  } catch (error) {
    console.error("Setup employer profile error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}
