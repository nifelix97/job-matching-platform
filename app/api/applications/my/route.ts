import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

const mockApplications = [
  {
    _id: "1",
    jobTitle: "Software Engineer",
    company: "Tech Rwanda",
    status: "pending",
    appliedAt: "2024-01-10T10:00:00Z",
    jobId: "job1",
  },
  {
    _id: "2",
    jobTitle: "UI/UX Designer",
    company: "Design Studio",
    status: "interview",
    appliedAt: "2024-01-08T14:30:00Z",
    jobId: "job2",
  },
  {
    _id: "3",
    jobTitle: "Marketing Coordinator",
    company: "Marketing Pro",
    status: "rejected",
    appliedAt: "2024-01-05T09:15:00Z",
    jobId: "job3",
  },
]

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader) {
      return NextResponse.json({ message: "Authorization header required" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key")

    return NextResponse.json({
      applications: mockApplications,
      total: mockApplications.length,
    })
  } catch (error) {
    console.error("Error fetching applications:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
