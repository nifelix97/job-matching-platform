import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader) {
      return NextResponse.json({ message: "Authorization header required" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as any

    const jobData = await request.json()

    // In a real app, you would save this to the database
    const newJob = {
      id: Date.now().toString(),
      employerId: decoded.userId,
      ...jobData,
      status: "active",
      applications: 0,
      views: 0,
      createdAt: new Date().toISOString(),
    }

    return NextResponse.json({
      message: "Job posted successfully",
      job: newJob,
    })
  } catch (error) {
    console.error("Error posting job:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
