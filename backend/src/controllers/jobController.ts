import type { Request, Response } from "express"
import Job from "../models/Job"
import User from "../models/User"
import type { AuthRequest } from "../middleware/auth"

export const createJob = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Verify user is an employer
    const user = await User.findById(req.userId)
    if (!user || user.role !== "employer") {
      res.status(403).json({
        success: false,
        message: "Only employers can create jobs",
      })
      return
    }

    const job = new Job({
      ...req.body,
      employerId: req.userId,
      company: user.company?.name || `${user.firstName} ${user.lastName}`,
    })

    await job.save()

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job,
    })
  } catch (error) {
    console.error("Create job error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const getJobs = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, search, location, type, category } = req.query

    const query: any = { isActive: true }

    // Add search filters
    if (search) {
      query.$text = { $search: search as string }
    }
    if (location && location !== "All Locations") {
      query.location = location
    }
    if (type && type !== "All Types") {
      query.type = type
    }
    if (category) {
      query.category = category
    }

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit) * Number(page))
      .skip((Number(page) - 1) * Number(limit))
      .populate("employerId", "firstName lastName company")

    const total = await Job.countDocuments(query)

    res.json({
      success: true,
      jobs,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    })
  } catch (error) {
    console.error("Get jobs error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const getJobById = async (req: Request, res: Response): Promise<void> => {
  try {
    const job = await Job.findById(req.params.id).populate("employerId", "firstName lastName company")

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found",
      })
      return
    }

    // Increment view count
    job.views += 1
    await job.save()

    res.json({
      success: true,
      job,
    })
  } catch (error) {
    console.error("Get job error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const getRecommendedJobs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.userId)
    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found",
      })
      return
    }

    // Simple recommendation based on user's skills and location
    const query: any = { isActive: true }

    if (user.preferredLocation) {
      query.location = user.preferredLocation
    }

    const jobs = await Job.find(query)
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("employerId", "firstName lastName company")

    res.json({
      success: true,
      jobs,
      total: jobs.length,
    })
  } catch (error) {
    console.error("Get recommended jobs error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const getEmployerJobs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const jobs = await Job.find({ employerId: req.userId }).sort({ createdAt: -1 })

    res.json({
      success: true,
      jobs,
    })
  } catch (error) {
    console.error("Get employer jobs error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const updateJob = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const job = await Job.findOneAndUpdate({ _id: req.params.id, employerId: req.userId }, req.body, {
      new: true,
      runValidators: true,
    })

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found or unauthorized",
      })
      return
    }

    res.json({
      success: true,
      message: "Job updated successfully",
      job,
    })
  } catch (error) {
    console.error("Update job error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}

export const deleteJob = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      employerId: req.userId,
    })

    if (!job) {
      res.status(404).json({
        success: false,
        message: "Job not found or unauthorized",
      })
      return
    }

    res.json({
      success: true,
      message: "Job deleted successfully",
    })
  } catch (error) {
    console.error("Delete job error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
}
