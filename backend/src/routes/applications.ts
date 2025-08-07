import express from "express"
import {
  applyForJob,
  getUserApplications,
  getEmployerApplications,
  updateApplicationStatus,
} from "../controllers/applicationController"
import { auth } from "../middleware/auth"

const router = express.Router()

// Apply for a job
router.post("/", auth, applyForJob)

// Get user's applications
router.get("/my", auth, getUserApplications)

// Get applications for employer's jobs
router.get("/employer", auth, getEmployerApplications)

// Update application status (employers only)
router.put("/:id/status", auth, updateApplicationStatus)

export default router
