import mongoose, { type Document, Schema } from "mongoose"

export interface IJob extends Document {
  title: string
  description: string
  requirements: string[]
  location: string
  type: "full-time" | "part-time" | "contract" | "internship" | "seasonal"
  salary: string
  category: string
  experience: string
  education: string
  deadline: Date
  employerId: mongoose.Types.ObjectId
  company: string
  isActive: boolean
  views: number
  applicationsCount: number
  createdAt: Date
  updatedAt: Date
}

const jobSchema = new Schema<IJob>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    requirements: [
      {
        type: String,
        trim: true,
      },
    ],
    location: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["full-time", "part-time", "contract", "internship", "seasonal"],
      required: true,
    },
    salary: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
    },
    experience: {
      type: String,
      required: true,
    },
    education: {
      type: String,
      required: true,
    },
    deadline: {
      type: Date,
      required: true,
    },
    employerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    applicationsCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
)

// Index for search functionality
jobSchema.index({ title: "text", description: "text", company: "text" })
jobSchema.index({ location: 1, type: 1, category: 1 })
jobSchema.index({ employerId: 1 })

export default mongoose.model<IJob>("Job", jobSchema)
