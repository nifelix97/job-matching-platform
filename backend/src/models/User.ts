import bcrypt from "bcryptjs"
import mongoose, { type Document, Schema } from "mongoose"

export interface IUser extends Document {
  firstName: string
  lastName: string
  email: string
  password: string
  role: "jobseeker" | "employer"
  phone?: string
  location?: string
  profileCompleted: boolean

  // Password reset fields
  passwordResetToken?: string
  passwordResetExpires?: Date

  // Job seeker specific fields
  bio?: string
  experience?: string
  education?: string
  skills?: string[]
  portfolio?: string
  linkedin?: string
  github?: string
  expectedSalary?: string
  availability?: string
  preferredLocation?: string
  resumeUrl?: string

  // Employer specific fields
  company?: {
    name: string
    description: string
    industry: string
    size: string
    website?: string
    location: string
    contactPerson: string
    contactEmail: string
    contactPhone: string
    logoUrl?: string
  }

  createdAt: Date
  updatedAt: Date
  comparePassword(candidatePassword: string): Promise<boolean>
}

const userSchema = new Schema<IUser>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["jobseeker", "employer"],
      required: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },

    // Password reset fields
    passwordResetToken: {
      type: String,
    },
    passwordResetExpires: {
      type: Date,
    },

    // Job seeker fields
    bio: String,
    experience: String,
    education: String,
    skills: [String],
    portfolio: String,
    linkedin: String,
    github: String,
    expectedSalary: String,
    availability: String,
    preferredLocation: String,
    resumeUrl: String,

    // Employer fields
    company: {
      name: String,
      description: String,
      industry: String,
      size: String,
      website: String,
      location: String,
      contactPerson: String,
      contactEmail: String,
      contactPhone: String,
      logoUrl: String,
    },
  },
  {
    timestamps: true,
  },
)

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next()

  try {
    const salt = await bcrypt.genSalt(12)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error as Error)
  }
})

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password)
}

export default mongoose.model<IUser>("User", userSchema)
