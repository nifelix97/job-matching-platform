import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader) {
      return NextResponse.json({ success: false, message: "Authorization header required" }, { status: 401 })
    }

    const token = authHeader.split(" ")[1]
    if (!token || !token.startsWith("token_")) {
      return NextResponse.json({ success: false, message: "Invalid token" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("resume") as File

    if (!file) {
      return NextResponse.json({ success: false, message: "No file uploaded" }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid file type. Please upload PDF, DOC, or DOCX files only.",
        },
        { status: 400 },
      )
    }

    // Validate file size (5MB limit)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        {
          success: false,
          message: "File too large. Please upload files smaller than 5MB.",
        },
        { status: 400 },
      )
    }

    // In a real app, you would:
    // 1. Upload to cloud storage (AWS S3, Cloudinary, etc.)
    // 2. Save file URL to user profile in database
    // 3. Possibly extract text for search/matching

    const fileSize = file.size
    const fileName = file.name
    const fileType = file.type

    // Mock successful upload
    const resumeUrl = `/uploads/resumes/${Date.now()}-${fileName}`

    console.log("Resume uploaded:", { fileName, fileSize, fileType })

    return NextResponse.json({
      success: true,
      message: "Resume uploaded successfully",
      resumeUrl,
      fileName,
      fileSize,
      fileType,
    })
  } catch (error) {
    console.error("Error uploading resume:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
