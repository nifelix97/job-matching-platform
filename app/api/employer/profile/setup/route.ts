import jwt from "jsonwebtoken"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader) {
      return NextResponse.json({ success: false, message: "Authorization header required" }, { status: 401 })
    }

    const token = authHeader.replace("Bearer ", "")
    if (!token) {
      return NextResponse.json({ success: false, message: "No token provided" }, { status: 401 })
    }

    // Verify JWT token
    let decoded: any
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key")
    } catch (error) {
      return NextResponse.json({ success: false, message: "Invalid token" }, { status: 401 })
    }

    const companyData = await request.json()
    console.log("Company profile setup data received:", companyData)

    // In a real app, you would save this to the database
    // For now, we'll make a request to the backend API
    const backendResponse = await fetch(`${process.env.BACKEND_URL || "http://localhost:5000/api"}/users/employer/profile/setup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(companyData),
    })

    if (!backendResponse.ok) {
      const errorData = await backendResponse.json().catch(() => ({}))
      return NextResponse.json({ 
        success: false, 
        message: errorData.message || "Failed to update profile" 
      }, { status: backendResponse.status })
    }

    const result = await backendResponse.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error setting up employer profile:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
