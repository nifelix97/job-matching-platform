import type { Response } from "express"
import { v2 as cloudinary } from "cloudinary"
import User from "../models/User"
import type { AuthRequest } from "../middleware/auth"

// Configure Cloudinary (you can also use local storage)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const uploadResume = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "No file uploaded",
      })
      return
    }

    // For demo purposes, we'll just simulate file upload
    // In production, upload to Cloudinary or AWS S3
    const resumeUrl = `https://example.com/resumes/${Date.now()}-${req.file.originalname}`

    // Update user's resume URL
    await User.findByIdAndUpdate(req.userId, { resumeUrl })

    res.json({
      success: true,
      message: "Resume uploaded successfully",
      resumeUrl,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
    })
  } catch (error) {
    console.error("Upload resume error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const uploadLogo = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "No file uploaded",
      })
      return
    }

    // For demo purposes, we'll just simulate file upload
    const logoUrl = `https://example.com/logos/${Date.now()}-${req.file.originalname}`

    // Update user's company logo URL
    await User.findByIdAndUpdate(req.userId, { "company.logoUrl": logoUrl })

    res.json({
      success: true,
      message: "Logo uploaded successfully",
      logoUrl,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
    })
  } catch (error) {
    console.error("Upload logo error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}
