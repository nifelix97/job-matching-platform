"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { api } from "@/lib/api"
import { Calendar, FileText, MapPin, Search } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

type Application = {
  _id: string
  jobId: {
    _id: string
    title: string
    company: string
    location: string
    type: string
    salary: string
  }
  status: string
  appliedAt: string
  coverLetter?: string
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([])
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All Status")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true)
        setError("")
        
        // Check if user is logged in
        const token = localStorage.getItem("token")
        if (!token) {
          router.push("/auth/login")
          return
        }

        const data = await api.getUserApplications()
        console.log("Applications API response:", data) // Debug log
        // Type assertion to help TypeScript understand the structure
        const typedData = data as { success: boolean; applications?: any[]; message?: string }
        if (typedData.success) {
          const apps = typedData.applications || []
          console.log("Parsed applications:", apps) // Debug log
          setApplications(apps)
          setFilteredApplications(apps)
        } else {
          setError(typedData.message || "Failed to fetch applications")
        }
      } catch (err: any) {
        console.error("Error fetching applications:", err)
        setError(err.message || "Failed to fetch applications")
        
        // If unauthorized, redirect to login
        if (err.message?.includes("401") || err.message?.includes("unauthorized")) {
          localStorage.removeItem("token")
          localStorage.removeItem("user")
          router.push("/auth/login")
        }
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [router])

  useEffect(() => {
    filterApplications()
  }, [searchTerm, statusFilter, applications])

  const filterApplications = () => {
    let filtered = applications

    if (searchTerm) {
      filtered = filtered.filter(
        (app: Application) =>
          app.jobId?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          app.jobId?.company?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "All Status") {
      filtered = filtered.filter((app: Application) => app.status === statusFilter.toLowerCase())
    }

    setFilteredApplications(filtered)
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <img src="/youthconnect-logo.svg" alt="YouthConnect" className="h-10 w-auto" />
              <span className="text-xl font-bold text-gray-900">YouthConnect</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link href="/dashboard" className="text-gray-700 hover:text-blue-600">
                Dashboard
              </Link>
              <Link href="/jobs" className="text-gray-700 hover:text-blue-600">
                Browse Jobs
              </Link>
              <Link href="/applications" className="text-blue-600 font-medium">
                Applications
              </Link>
              <Link href="/profile" className="text-gray-700 hover:text-blue-600">
                Profile
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Applications</h1>
          <p className="text-gray-600">Track the status of your job applications</p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search applications..."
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
                  <SelectItem value="All Status">All Status</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Interview">Interview</SelectItem>
                  <SelectItem value="Accepted">Accepted</SelectItem>
                  <SelectItem value="Rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Applications List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {error && (
              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="text-red-600 text-center">
                    <p className="font-medium">Error loading applications</p>
                    <p className="text-sm">{error}</p>
                    <Button 
                      onClick={() => window.location.reload()} 
                      variant="outline" 
                      className="mt-2"
                    >
                      Retry
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-6">
                {filteredApplications.map((app: Application) => (
                  <Card key={app._id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 mb-1">{app.jobId?.title || 'Job Title'}</h3>
                          <p className="text-blue-600 font-medium mb-2">{app.jobId?.company || 'Company'}</p>
                          <div className="flex items-center text-gray-600 mb-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            {app.jobId?.location || 'Location'}
                            <Calendar className="h-4 w-4 ml-4 mr-1" />
                            Applied {getTimeAgo(app.appliedAt)}
                          </div>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                          <Badge className={getStatusColor(app.status)}>
                            {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                          </Badge>
                          <Badge variant="secondary">{app.jobId?.type || 'Type'}</Badge>
                        </div>
                      </div>

                      <div className="text-green-600 font-semibold mb-4">{app.jobId?.salary || 'Salary not specified'}</div>

                      <div className="flex space-x-3">
                        <Button variant="outline" size="sm">
                          View Job
                        </Button>
                        <Button variant="outline" size="sm">
                          <FileText className="h-4 w-4 mr-2" />
                          View Application
                        </Button>
                        {app.status === "interview" && <Button size="sm">Schedule Interview</Button>}
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredApplications.length === 0 && !loading && (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No applications found</h3>
                      <p className="text-gray-600 mb-4">
                        {searchTerm || statusFilter !== "All Status"
                          ? "Try adjusting your search criteria."
                          : "You haven't applied to any jobs yet."}
                      </p>
                      {!searchTerm && statusFilter === "All Status" && (
                        <Link href="/jobs">
                          <Button>Browse Jobs</Button>
                        </Link>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Application Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Application Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Total Applications</span>
                    <Badge variant="secondary">{applications.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Pending</span>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {applications.filter((app: any) => app.status === "pending").length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Interviews</span>
                    <Badge className="bg-blue-100 text-blue-800">
                      {applications.filter((app: any) => app.status === "interview").length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Accepted</span>
                    <Badge className="bg-green-100 text-green-800">
                      {applications.filter((app: any) => app.status === "accepted").length}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Rejected</span>
                    <Badge className="bg-red-100 text-red-800">
                      {applications.filter((app: any) => app.status === "rejected").length}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/jobs">
                  <Button className="w-full">Browse More Jobs</Button>
                </Link>
                <Link href="/profile">
                  <Button variant="outline" className="w-full bg-transparent">
                    Update Profile
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="outline" className="w-full bg-transparent">
                    Back to Dashboard
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
