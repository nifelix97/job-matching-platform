import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

export async function PUT(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader) {
      return NextResponse.json({ message: "Authorization header required" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as any

    const profileData = await request.json()

    // In a real app, you would update the user in the database
    const updatedUser = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      ...profileData,
      updatedAt: new Date().toISOString(),
    }

    return NextResponse.json({
      message: "Profile updated successfully",
      user: updatedUser,
    })
  } catch (error) {
    console.error("Error updating profile:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
