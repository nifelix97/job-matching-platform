import { type NextRequest, NextResponse } from "next/server"

// Mock user database - in production, this would be a real database
const users = [
  {
    id: "1",
    email: "jobseeker@demo.com",
    password: "password123", // In production, this would be hashed
    firstName: "John",
    lastName: "Doe",
    role: "jobseeker",
    phone: "+250 788 123 456",
    location: "kigali",
  },
  {
    id: "2",
    email: "employer@demo.com",
    password: "password123", // In production, this would be hashed
    firstName: "Jane",
    lastName: "Smith",
    role: "employer",
    phone: "+250 788 654 321",
    location: "kigali",
    company: "Tech Solutions Rwanda",
  },
]

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    console.log("Login attempt for:", email)

    if (!email || !password) {
      return NextResponse.json({ success: false, message: "Email and password are required" }, { status: 400 })
    }

    // Find user by email
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (!user) {
      return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 })
    }

    // Check password (simplified for demo - in production use bcrypt)
    if (user.password !== password) {
      return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 })
    }

    // Generate a simple token (in production use JWT)
    const token = `token_${user.id}_${Date.now()}`

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user

    console.log("Login successful for:", email)

    return NextResponse.json({
      success: true,
      message: "Login successful",
      token,
      user: userWithoutPassword,
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
