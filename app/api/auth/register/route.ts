import { type NextRequest, NextResponse } from "next/server"

// Mock user storage - in production, this would be a real database
const users: any[] = [
  {
    id: "1",
    email: "jobseeker@demo.com",
    password: "password123",
    firstName: "John",
    lastName: "Doe",
    role: "jobseeker",
    phone: "+250 788 123 456",
    location: "kigali",
  },
  {
    id: "2",
    email: "employer@demo.com",
    password: "password123",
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
    const { firstName, lastName, email, password, phone, location, role } = body

    console.log("Registration attempt for:", email)

    // Validate required fields
    if (!firstName || !lastName || !email || !password || !role) {
      return NextResponse.json({ success: false, message: "All fields are required" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 6 characters long" },
        { status: 400 },
      )
    }

    // Check if user already exists
    const existingUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase())
    if (existingUser) {
      return NextResponse.json({ success: false, message: "User with this email already exists" }, { status: 400 })
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      firstName,
      lastName,
      email: email.toLowerCase(),
      password, // In production, hash this password
      phone: phone || "",
      location: location || "",
      role,
      createdAt: new Date().toISOString(),
      profileCompleted: false,
    }

    // Add to mock database
    users.push(newUser)

    // Generate simple token (in production use JWT)
    const token = `token_${newUser.id}_${Date.now()}`

    // Remove password from response
    const { password: _, ...userWithoutPassword } = newUser

    console.log("Registration successful for:", email)

    return NextResponse.json({
      success: true,
      message: "Registration successful",
      token,
      user: userWithoutPassword,
    })
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
