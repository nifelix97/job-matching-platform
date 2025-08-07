"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { api } from "@/lib/api"
import { Bell, Briefcase, Building, Eye, LogOut, Plus, Users } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function EmployerDashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [jobs, setJobs] = useState<any[]>([])
  const [applications, setApplications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (userData) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      
      // Check if user is employer
      if (parsedUser.role !== "employer") {
        router.push("/dashboard")
        return
      }
    } else {
      router.push("/auth/login")
      return
    }
    
    fetchData()
  }, [router])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError("")
      
      // Fetch employer's jobs and applications in parallel
      const [jobsDataRaw, appsDataRaw] = await Promise.all([
        api.getEmployerJobs().catch(() => ({ jobs: [] })),
        api.getEmployerApplications().catch(() => ({ applications: [] }))
      ])

      const jobsData = jobsDataRaw as { jobs: any[] }
      const appsData = appsDataRaw as { applications: any[] }
      
      if (jobsData.jobs) {
        setJobs(jobsData.jobs)
      }
      
      if (appsData.applications) {
        setApplications(appsData.applications)
      }
    } catch (err: any) {
      console.error("Error fetching employer dashboard data:", err)
      setError("Failed to load dashboard data")
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    router.push("/")
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "interview":
        return "bg-blue-100 text-blue-800"
      case "accepted":
        return "bg-green-100 text-green-800"
      case "rejected":
        return "bg-red-100 text-red-800"
      case "active":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return "1 day ago"
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`
    return `${Math.ceil(diffDays / 30)} months ago`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Building className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">Employer Dashboard</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link href="/employer/dashboard" className="text-blue-600 font-medium">
                Dashboard
              </Link>
              <Link href="/employer/jobs" className="text-gray-700 hover:text-blue-600">
                My Jobs
              </Link>
              <Link href="/employer/candidates" className="text-gray-700 hover:text-blue-600">
                Candidates
              </Link>
              <Link href="/employer/profile" className="text-gray-700 hover:text-blue-600">
                Company Profile
              </Link>
            </nav>
            <div className="flex items-center space-x-4">
              <Link href="/employer/jobs/post">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Post Job
                </Button>
              </Link>
              <Button variant="ghost" size="sm">
                <Bell className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} title="Logout">
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user?.firstName || "Employer"}!</h1>
          <p className="text-gray-600">Manage your job postings and find the best candidates.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Briefcase className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Jobs</p>
                  <p className="text-2xl font-bold text-gray-900">{jobs.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Applications</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {jobs.reduce((sum: number, job: any) => sum + job.applications, 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Eye className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {jobs.reduce((sum: number, job: any) => sum + job.views, 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-red-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending Reviews</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {applications.filter((app: any) => app.status === "pending").length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Jobs */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Your Job Postings</CardTitle>
                    <CardDescription>Manage your active job listings</CardDescription>
                  </div>
                  <Link href="/employer/jobs/post">
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Post New Job
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {jobs.map((job: any) => (
                    <div key={job._id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{job.title}</h3>
                          <p className="text-sm text-gray-600">Posted {new Date(job.postedAt).toLocaleDateString()}</p>
                        </div>
                        <Badge className={getStatusColor(job.status)}>{job.status}</Badge>
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex space-x-4 text-sm text-gray-600">
                          <span>{job.applications} applications</span>
                          <span>{job.views} views</span>
                        </div>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline">
                            Edit
                          </Button>
                          <Button size="sm">View Applications</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {jobs.length === 0 && (
                    <div className="text-center py-8">
                      <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs posted yet</h3>
                      <p className="text-gray-600 mb-4">Start by posting your first job to attract candidates.</p>
                      <Link href="/employer/jobs/post">
                        <Button>Post Your First Job</Button>
                      </Link>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Applications */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Recent Applications</CardTitle>
                <CardDescription>Latest candidate applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {applications.map((app: any) => (
                    <div key={app._id} className="border-b pb-3 last:border-b-0">
                      <h4 className="font-medium">{app.candidateName}</h4>
                      <p className="text-sm text-gray-600">{app.jobTitle}</p>
                      <div className="flex justify-between items-center mt-2">
                        <Badge className={getStatusColor(app.status)}>{app.status}</Badge>
                        <span className="text-xs text-gray-500">{new Date(app.appliedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                  {applications.length === 0 && <p className="text-gray-600 text-center py-4">No applications yet</p>}
                </div>
                <div className="mt-4">
                  <Link href="/employer/applications">
                    <Button variant="outline" size="sm" className="w-full bg-transparent">
                      View All Applications
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
