import express from "express"
import multer from "multer"
import { uploadResume, uploadLogo } from "../controllers/uploadController"
import { auth } from "../middleware/auth"

const router = express.Router()

// Configure multer for file uploads
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === "resume") {
      // Allow PDF, DOC, DOCX for resumes
      const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ]
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true)
      } else {
        cb(new Error("Invalid file type. Only PDF, DOC, and DOCX files are allowed."))
      }
    } else if (file.fieldname === "logo") {
      // Allow images for logos
      const allowedTypes = ["image/jpeg", "image/png", "image/svg+xml"]
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true)
      } else {
        cb(new Error("Invalid file type. Only JPEG, PNG, and SVG files are allowed."))
      }
    } else {
      cb(new Error("Invalid field name."))
    }
  },
})

// Upload resume
router.post("/resume", auth, upload.single("resume"), uploadResume)

// Upload company logo
router.post("/logo", auth, upload.single("logo"), uploadLogo)

export default router
