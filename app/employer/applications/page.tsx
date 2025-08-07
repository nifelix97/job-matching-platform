"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api } from "@/lib/api"
import { Briefcase, Calendar, FileText, Search, User } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

export default function EmployerApplicationsPage() {
  type Application = {
    _id: string
    candidateName?: string
    jobTitle?: string
    appliedAt: string
    status: string
    coverLetter?: string
    // add other fields as needed
  }
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const router = useRouter()

  useEffect(() => {
    const user = localStorage.getItem("user")
    if (!user) {
      router.push("/auth/login")
      return
    }

    const userData = JSON.parse(user)
    if (userData.role !== "employer") {
      router.push("/dashboard")
      return
    }

    fetchApplications()
  }, [router])

  const fetchApplications = async () => {
    try {
      setLoading(true)
      setError("")
      
      const data = await api.getEmployerApplications() as any
      if (data.success) {
        setApplications(data.applications || [])
      } else {
        setError(data.message || "Failed to fetch applications")
      }
    } catch (err: any) {
      console.error("Error fetching applications:", err)
      setError(err.message || "Failed to fetch applications")
    } finally {
      setLoading(false)
    }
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

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    try {
      // TODO: Implement status update API call
      console.log("Updating application", applicationId, "to", newStatus)
      
      // Update local state for now
      setApplications(prev => 
        prev.map((app: any) => 
          app._id === applicationId ? { ...app, status: newStatus } : app
        )
      )
    } catch (err) {
      console.error("Error updating application status:", err)
    }
  }

  const filteredApplications = applications.filter((app: any) => {
    const matchesSearch = 
      app.candidateName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.jobTitle?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === "all" || app.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Briefcase className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">JobMatch Rwanda</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link href="/employer/dashboard" className="text-gray-700 hover:text-blue-600">
                Dashboard
              </Link>
              <Link href="/employer/jobs" className="text-gray-700 hover:text-blue-600">
                My Jobs
              </Link>
              <Link href="/employer/candidates" className="text-gray-700 hover:text-blue-600">
                Candidates
              </Link>
              <Link href="/employer/profile" className="text-gray-700 hover:text-blue-600">
                Profile
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Applications</h1>
          <p className="text-gray-600">Review and manage applications for your job postings</p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search by candidate name or job title..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="interview">Interview</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Error State */}
        {error && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="text-red-600 text-center">
                <p className="font-medium">Error loading applications</p>
                <p className="text-sm">{error}</p>
                <Button 
                  onClick={fetchApplications} 
                  variant="outline" 
                  className="mt-2"
                  disabled={loading}
                >
                  {loading ? "Loading..." : "Retry"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Applications List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {filteredApplications.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || statusFilter !== "all" 
                      ? "Try adjusting your search criteria."
                      : "You haven't received any applications yet."}
                  </p>
                  {!searchTerm && statusFilter === "all" && (
                    <Link href="/employer/jobs/post">
                      <Button>Post a Job</Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredApplications.map((app: any) => (
                <Card key={app._id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{app.candidateName || "Anonymous Candidate"}</h3>
                          <p className="text-blue-600 font-medium">{app.jobTitle}</p>
                          <div className="flex items-center text-gray-600 text-sm mt-1">
                            <Calendar className="h-4 w-4 mr-1" />
                            Applied {getTimeAgo(app.appliedAt)}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end space-y-2">
                        <Badge className={getStatusColor(app.status)}>
                          {app.status?.charAt(0).toUpperCase() + app.status?.slice(1)}
                        </Badge>
                      </div>
                    </div>

                    {app.coverLetter && (
                      <div className="mb-4">
                        <h4 className="font-medium text-gray-900 mb-2">Cover Letter:</h4>
                        <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                          {app.coverLetter}
                        </p>
                      </div>
                    )}

                    <div className="flex justify-between items-center">
                      <div className="flex space-x-3">
                        <Button variant="outline" size="sm">
                          <FileText className="h-4 w-4 mr-2" />
                          View Resume
                        </Button>
                        <Button variant="outline" size="sm">
                          <User className="h-4 w-4 mr-2" />
                          View Profile
                        </Button>
                      </div>
                      
                      <div className="flex space-x-2">
                        {app.status === "pending" && (
                          <>
                            <Button 
                              size="sm" 
                              onClick={() => handleStatusChange(app._id, "interview")}
                            >
                              Interview
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleStatusChange(app._id, "rejected")}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                        {app.status === "interview" && (
                          <>
                            <Button 
                              size="sm"
                              onClick={() => handleStatusChange(app._id, "accepted")}
                            >
                              Accept
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleStatusChange(app._id, "rejected")}
                            >
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-gray-900">{applications.length}</div>
              <div className="text-sm text-gray-600">Total Applications</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {applications.filter((app: any) => app.status === "pending").length}
              </div>
              <div className="text-sm text-gray-600">Pending Review</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-blue-600">
                {applications.filter((app: any) => app.status === "interview").length}
              </div>
              <div className="text-sm text-gray-600">In Interview</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-green-600">
                {applications.filter((app: any) => app.status === "accepted").length}
              </div>
              <div className="text-sm text-gray-600">Accepted</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
