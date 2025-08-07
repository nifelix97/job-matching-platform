import type { Request, Response, NextFunction } from "express"

export const errorHandler = (error: any, req: Request, res: Response, next: NextFunction): void => {
  console.error("Error:", error)

  // Mongoose validation error
  if (error.name === "ValidationError") {
    const errors = Object.values(error.errors).map((err: any) => err.message)
    res.status(400).json({
      success: false,
      message: "Validation Error",
      errors,
    })
    return
  }

  // Mongoose duplicate key error
  if (error.code === 11000) {
    const field = Object.keys(error.keyValue)[0]
    res.status(400).json({
      success: false,
      message: `${field} already exists`,
    })
    return
  }

  // JWT error
  if (error.name === "JsonWebTokenError") {
    res.status(401).json({
      success: false,
      message: "Invalid token",
    })
    return
  }

  // Multer error
  if (error.code === "LIMIT_FILE_SIZE") {
    res.status(400).json({
      success: false,
      message: "File too large",
    })
    return
  }

  // Default error
  res.status(500).json({
    success: false,
    message: "Internal server error",
  })
}
