import bcrypt from "bcryptjs"
import dotenv from "dotenv"
import mongoose from "mongoose"

// Load environment variables
dotenv.config()

// Import User model (we'll need to adjust the import path)
import User from "../src/models/User"

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/jobmatch_rwanda"

async function createDemoUsers() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI)
    console.log("✅ Connected to MongoDB")

    // Hash the password
    const hashedPassword = await bcrypt.hash("password123", 12)

    // Create Job Seeker Demo User
    const jobSeekerExists = await User.findOne({ email: "jobseeker@demo.com" })
    if (!jobSeekerExists) {
      const jobSeeker = new User({
        name: "Demo Job Seeker",
        email: "jobseeker@demo.com",
        password: hashedPassword,
        role: "jobseeker",
        isEmailVerified: true,
        profile: {
          skills: ["JavaScript", "React", "Node.js", "MongoDB"],
          experience: "2 years",
          education: "Bachelor's in Computer Science",
          location: "Kigali, Rwanda"
        }
      })
      
      await jobSeeker.save()
      console.log("✅ Created Job Seeker demo user: jobseeker@demo.com")
    } else {
      console.log("ℹ️ Job Seeker demo user already exists")
    }

    // Create Employer Demo User
    const employerExists = await User.findOne({ email: "employer@demo.com" })
    if (!employerExists) {
      const employer = new User({
        name: "Demo Employer",
        email: "employer@demo.com",
        password: hashedPassword,
        role: "employer",
        isEmailVerified: true,
        profile: {
          company: "Tech Rwanda Ltd",
          website: "https://techrwanda.com",
          description: "Leading technology company in Rwanda",
          location: "Kigali, Rwanda",
          industry: "Technology"
        }
      })
      
      await employer.save()
      console.log("✅ Created Employer demo user: employer@demo.com")
    } else {
      console.log("ℹ️ Employer demo user already exists")
    }

    console.log("\n🎉 Demo users setup complete!")
    console.log("You can now login with:")
    console.log("📧 Job Seeker: jobseeker@demo.com / password123")
    console.log("🏢 Employer: employer@demo.com / password123")

  } catch (error) {
    console.error("❌ Error creating demo users:", error)
  } finally {
    await mongoose.disconnect()
    console.log("📤 Disconnected from MongoDB")
    process.exit(0)
  }
}

createDemoUsers()
