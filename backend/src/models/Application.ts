import mongoose, { type Document, Schema } from "mongoose"

export interface IApplication extends Document {
  jobId: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  employerId: mongoose.Types.ObjectId
  status: "pending" | "interview" | "accepted" | "rejected"
  coverLetter?: string
  resumeUrl?: string
  appliedAt: Date
  updatedAt: Date
}

const applicationSchema = new Schema<IApplication>(
  {
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    employerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "interview", "accepted", "rejected"],
      default: "pending",
    },
    coverLetter: {
      type: String,
    },
    resumeUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
)

// Prevent duplicate applications
applicationSchema.index({ jobId: 1, userId: 1 }, { unique: true })
applicationSchema.index({ userId: 1 })
applicationSchema.index({ employerId: 1 })

export default mongoose.model<IApplication>("Application", applicationSchema)
