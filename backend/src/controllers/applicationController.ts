import type { Response } from "express"
import Application from "../models/Application"
import Job from "../models/Job"
import User from "../models/User"
import type { AuthRequest } from "../middleware/auth"

export const applyForJob = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { jobId, coverLetter } = req.body

    // Check if job exists
    const job = await Job.findById(jobId)
    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      })
      return
    }

    // Check if user already applied
    const existingApplication = await Application.findOne({
      jobId,
      userId: req.userId,
    })

    if (existingApplication) {
      res.status(400).json({
        success: false,
        message: "You have already applied for this job",
      })
      return
    }

    // Get user's resume URL
    const user = await User.findById(req.userId)

    const application = new Application({
      jobId,
      userId: req.userId,
      employerId: job.employerId,
      coverLetter,
      resumeUrl: user?.resumeUrl,
    })

    await application.save()

    // Update job applications count
    job.applicationsCount += 1
    await job.save()

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    })
  } catch (error) {
    console.error("Apply for job error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const getUserApplications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const applications = await Application.find({ userId: req.userId })
      .populate("jobId", "title company location type salary")
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      applications,
      total: applications.length,
    })
  } catch (error) {
    console.error("Get user applications error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const getEmployerApplications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const applications = await Application.find({ employerId: req.userId })
      .populate("jobId", "title")
      .populate("userId", "firstName lastName email phone")
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      applications,
      total: applications.length,
    })
  } catch (error) {
    console.error("Get employer applications error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const updateApplicationStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body
    const { id } = req.params

    const application = await Application.findOneAndUpdate(
      { _id: id, employerId: req.userId },
      { status },
      { new: true },
    )

    if (!application) {
      res.status(404).json({
        success: false,
        message: "Application not found or unauthorized",
      })
      return
    }

    res.json({
      success: true,
      message: "Application status updated successfully",
      application,
    })
  } catch (error) {
    console.error("Update application status error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}
