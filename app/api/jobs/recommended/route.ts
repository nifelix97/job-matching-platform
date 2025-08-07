import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

const mockJobs = [
  {
    _id: "1",
    title: "Frontend Developer",
    company: "Tech Solutions Rwanda",
    location: "Kigali",
    type: "Full-time",
    salary: "600,000 - 900,000 RWF",
    description:
      "We're looking for a skilled Frontend Developer to join our team and work on exciting projects that impact thousands of users across Rwanda.",
    requirements: ["React.js", "TypeScript", "CSS", "JavaScript"],
    postedAt: "2024-01-15T10:00:00Z",
    category: "Technology",
  },
  {
    _id: "2",
    title: "Digital Marketing Specialist",
    company: "Rwanda Marketing Hub",
    location: "Kigali",
    type: "Full-time",
    salary: "450,000 - 650,000 RWF",
    description:
      "Join our marketing team to drive digital campaigns and help local businesses grow their online presence.",
    requirements: ["Social Media", "SEO", "Content Creation", "Analytics"],
    postedAt: "2024-01-14T14:30:00Z",
    category: "Marketing",
  },
  {
    _id: "3",
    title: "Data Analyst",
    company: "Analytics Pro",
    location: "Kigali",
    type: "Contract",
    salary: "500,000 - 700,000 RWF",
    description:
      "Analyze data to provide insights for business decisions in various sectors including agriculture and finance.",
    requirements: ["Python", "SQL", "Excel", "Statistics"],
    postedAt: "2024-01-13T09:15:00Z",
    category: "Data Science",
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

    // In a real app, you would filter jobs based on user preferences and skills
    return NextResponse.json({
      jobs: mockJobs,
      total: mockJobs.length,
    })
  } catch (error) {
    console.error("Error fetching recommended jobs:", error)
    return NextResponse.json({ message: "Internal server error" }, { status: 500 })
  }
}
