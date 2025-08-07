import express from "express"
import { body } from "express-validator"
import {
  createJob,
  getJobs,
  getJobById,
  getRecommendedJobs,
  getEmployerJobs,
  updateJob,
  deleteJob,
} from "../controllers/jobController"
import { auth } from "../middleware/auth"
import { validate } from "../middleware/validate"

const router = express.Router()

// Get all jobs with filters
router.get("/", getJobs)

// Get recommended jobs for user
router.get("/recommended", auth, getRecommendedJobs)

// Get employer's jobs
router.get("/employer", auth, getEmployerJobs)

// Get single job
router.get("/:id", getJobById)

// Create job (employers only)
router.post(
  "/",
  auth,
  [
    body("title").trim().notEmpty().withMessage("Job title is required"),
    body("description").trim().notEmpty().withMessage("Job description is required"),
    body("location").trim().notEmpty().withMessage("Location is required"),
    body("type").isIn(["full-time", "part-time", "contract", "internship", "seasonal"]).withMessage("Invalid job type"),
    body("salary").trim().notEmpty().withMessage("Salary is required"),
    body("category").trim().notEmpty().withMessage("Category is required"),
    body("deadline").isISO8601().withMessage("Valid deadline is required"),
    validate,
  ],
  createJob,
)

// Update job
router.put("/:id", auth, updateJob)

// Delete job
router.delete("/:id", auth, deleteJob)

export default router
