import type { Request, Response, NextFunction } from "express"
import jwt from "jsonwebtoken"
import User from "../models/User"

export interface AuthRequest extends Request {
  userId?: string
  user?: any
}

export const auth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.header("Authorization")
    if (!authHeader) {
      res.status(401).json({
        success: false,
        message: "No token, authorization denied",
      })
      return
    }

    const token = authHeader.replace("Bearer ", "")
    if (!token) {
      res.status(401).json({
        success: false,
        message: "No token, authorization denied",
      })
      return
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as any

    const user = await User.findById(decoded.userId).select("-password")
    if (!user) {
      res.status(401).json({
        success: false,
        message: "Token is not valid",
      })
      return
    }

    req.userId = decoded.userId
    req.user = user
    next()
  } catch (error) {
    console.error("Auth middleware error:", error)
    res.status(401).json({
      success: false,
      message: "Token is not valid",
    })
  }
}
