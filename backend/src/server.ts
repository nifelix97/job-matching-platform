import cors from "cors"
import dotenv from "dotenv"
import express from "express"
import rateLimit from "express-rate-limit"
import helmet from "helmet"
import morgan from "morgan"
import { connectDB } from "./config/database"
import { errorHandler } from "./middleware/errorHandler"
import applicationRoutes from "./routes/applications"
import authRoutes from "./routes/auth"
import jobRoutes from "./routes/jobs"
import uploadRoutes from "./routes/upload"
import userRoutes from "./routes/users"

// Load environment variables FIRST
dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Connect to MongoDB
connectDB()

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
})

// Middleware
app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
)
app.use(morgan("combined"))
app.use(limiter)
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true, limit: "10mb" }))

// Routes
app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes)
app.use("/api/jobs", jobRoutes)
app.use("/api/applications", applicationRoutes)
app.use("/api/upload", uploadRoutes)

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "JobMatch Rwanda API is running",
    timestamp: new Date().toISOString(),
  })
})

// Error handling middleware
app.use(errorHandler)

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  })
})

app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📱 Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:3000"}`)
  console.log(`🔗 API URL: http://localhost:${PORT}/api`)
  
  // Test email service connection (optional)
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      // Dynamically import email service after env vars are loaded
      const { emailService } = await import("./services/emailService")
      const emailConnected = await emailService.testConnection()
      if (emailConnected) {
        console.log("✅ Email service connected successfully")
      } else {
        console.log("⚠️  Email service connection failed - password reset emails will not be sent")
      }
    } catch (error) {
      console.log("⚠️  Email service not configured - password reset emails will not be sent")
    }
  } else {
    console.log("⚠️  Email credentials not configured - password reset emails will not be sent")
    console.log("   Set EMAIL_USER and EMAIL_PASS in .env file to enable email functionality")
  }
})

export default app
