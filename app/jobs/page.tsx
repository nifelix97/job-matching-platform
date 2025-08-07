"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { api } from "@/lib/api"
import { Briefcase, Clock, Heart, MapPin, Search } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"

interface Job {
  _id: string
  title: string
  company: string
  location: string
  type: string
  salary: string
  description: string
  requirements: string[]
  postedAt: string
  category: string
  experience?: string
  education?: string
  deadline?: string
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [locationFilter, setLocationFilter] = useState("All Locations")
  const [typeFilter, setTypeFilter] = useState("All Types")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [applying, setApplying] = useState<string | null>(null)
  const [appliedJobs, setAppliedJobs] = useState<Set<string>>(new Set())
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true)
        setError("")
        
        // Debug: Check authentication status
        const token = localStorage.getItem("token")
        const user = localStorage.getItem("user")
        console.log("Auth status:", { hasToken: !!token, hasUser: !!user })
        if (user) {
          console.log("User data:", JSON.parse(user))
        }
        
        const data = await api.getJobs() as any
        if (data.success) {
          setJobs(data.jobs || [])
          setFilteredJobs(data.jobs || [])
        } else {
          setError(data.message || "Failed to fetch jobs")
        }

        // Fetch user's applications if logged in
        if (token) {
          try {
            const applicationsData = await api.getUserApplications() as any
            if (applicationsData.success) {
              const appliedJobIds = new Set<string>(applicationsData.applications.map((app: any) => app.jobId._id || app.jobId))
              setAppliedJobs(appliedJobIds)
              console.log("Applied jobs:", appliedJobIds)
            }
          } catch (err) {
            console.error("Error fetching applications:", err)
            // Don't show error for applications, just continue
          }
        }
      } catch (err: any) {
        console.error("Error fetching jobs:", err)
        setError(err.message || "Failed to fetch jobs")
      } finally {
        setLoading(false)
      }
    }

    fetchJobs()
  }, [])

  useEffect(() => {
    filterJobs()
  }, [searchTerm, locationFilter, typeFilter, jobs])

  const handleApplyForJob = async (jobId: string) => {
    try {
      setApplying(jobId)
      
      const token = localStorage.getItem("token")
      if (!token) {
        toast({
          title: "Login Required",
          description: "Please log in to apply for jobs",
          variant: "destructive",
        })
        router.push("/auth/login")
        return
      }

      const user = localStorage.getItem("user")
      if (user) {
        const userData = JSON.parse(user)
        if (userData.role === "employer") {
          toast({
            title: "Access Denied",
            description: "Employers cannot apply for jobs. Please switch to a job seeker account.",
            variant: "destructive",
          })
          return
        }
      }

      console.log("Applying for job:", jobId) // Debug log

      const applicationData = {
        jobId,
        coverLetter: "I am interested in this position and believe I would be a great fit.",
      }

      console.log("Application data:", applicationData) // Debug log

      const data = await api.applyForJob(applicationData) as any
      console.log("Application response:", data) // Debug log
      
      if (data.success) {
        toast({
          title: "Application Submitted!",
          description: `Your application for ${jobs.find(j => j._id === jobId)?.title} has been submitted successfully.`,
        })
        // Mark this job as applied
        setAppliedJobs(prev => new Set([...prev, jobId]))
      } else {
        toast({
          title: "Application Failed",
          description: data.message || "Failed to submit application",
          variant: "destructive",
        })
      }
    } catch (err: any) {
      console.error("Error applying for job:", err)
      toast({
        title: "Application Error",
        description: err.message || "Failed to submit application. Please try again.",
        variant: "destructive",
      })
    } finally {
      setApplying(null)
    }
  }

  const filterJobs = () => {
    let filtered = jobs

    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (locationFilter !== "All Locations") {
      filtered = filtered.filter((job) => job.location === locationFilter)
    }

    if (typeFilter !== "All Types") {
      filtered = filtered.filter((job) => job.type === typeFilter)
    }

    setFilteredJobs(filtered)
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

  const JobDetailsModal = ({ job }: { job: Job }) => (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">View Details</Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{job.title}</DialogTitle>
          <DialogDescription className="text-lg text-blue-600 font-medium">
            {job.company} • {job.location}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="flex flex-wrap gap-3">
            <Badge variant="secondary">{job.type}</Badge>
            <Badge variant="outline">{job.category}</Badge>
            <Badge variant="outline">{getTimeAgo(job.postedAt)}</Badge>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-green-600 mb-2">Salary</h3>
            <p className="text-xl font-bold">{job.salary}</p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-3">Job Description</h3>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{job.description}</p>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-3">Requirements</h3>
            <ul className="space-y-2">
              {job.requirements.map((req, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-green-600 mr-2">•</span>
                  <span className="text-gray-700">{req}</span>
                </li>
              ))}
            </ul>
          </div>
          
          {job.experience && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Experience Required</h3>
              <p className="text-gray-700">{job.experience}</p>
            </div>
          )}
          
          {job.education && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Education Required</h3>
              <p className="text-gray-700">{job.education}</p>
            </div>
          )}
          
          {job.deadline && (
            <div>
              <h3 className="text-lg font-semibold mb-2">Application Deadline</h3>
              <p className="text-gray-700">{new Date(job.deadline).toLocaleDateString()}</p>
            </div>
          )}
          
          <div className="flex gap-3 pt-4">
            <Button 
              className="flex-1"
              onClick={() => handleApplyForJob(job._id)}
              disabled={applying === job._id || appliedJobs.has(job._id)}
              variant={appliedJobs.has(job._id) ? "secondary" : "default"}
            >
              {applying === job._id ? "Applying..." : 
               appliedJobs.has(job._id) ? "Applied ✓" : "Apply Now"}
            </Button>
            <Button variant="outline">
              <Heart className="h-4 w-4 mr-2" />
              Save Job
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )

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
              <Link href="/jobs" className="text-blue-600 font-medium">
                Browse Jobs
              </Link>
              <Link href="/applications" className="text-gray-700 hover:text-blue-600">
                Applications
              </Link>
              <Link href="/profile" className="text-gray-700 hover:text-blue-600">
                Profile
              </Link>
            </nav>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Heart className="h-4 w-4 mr-2" />
                Saved
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Next Job</h1>
          <p className="text-gray-600">Discover {filteredJobs.length} job opportunities across Rwanda</p>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search jobs, companies, or keywords..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={locationFilter} onValueChange={setLocationFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Locations">All Locations</SelectItem>
                  <SelectItem value="Kigali">Kigali</SelectItem>
                  <SelectItem value="Butare">Butare</SelectItem>
                  <SelectItem value="Musanze">Musanze</SelectItem>
                  <SelectItem value="Gisenyi">Gisenyi</SelectItem>
                  <SelectItem value="Ruhengeri">Ruhengeri</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Job Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Types">All Types</SelectItem>
                  <SelectItem value="Full-time">Full-time</SelectItem>
                  <SelectItem value="Part-time">Part-time</SelectItem>
                  <SelectItem value="Contract">Contract</SelectItem>
                  <SelectItem value="Seasonal">Seasonal</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Job Listings */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {error && (
              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="text-red-600 text-center">
                    <p className="font-medium">Error loading jobs</p>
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
                {filteredJobs.map((job) => (
                  <Card key={job._id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-gray-900 mb-1">{job.title}</h3>
                          <p className="text-blue-600 font-medium mb-2">{job.company}</p>
                          <div className="flex items-center text-gray-600 mb-2">
                            <MapPin className="h-4 w-4 mr-1" />
                            {job.location}
                            <Clock className="h-4 w-4 ml-4 mr-1" />
                            {getTimeAgo(job.postedAt)}
                          </div>
                        </div>
                        <div className="flex flex-col items-end space-y-2">
                          <Badge variant="secondary">{job.type}</Badge>
                          <Button variant="ghost" size="sm">
                            <Heart className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="text-green-600 font-semibold mb-3">{job.salary}</div>

                      <p className="text-gray-600 mb-4 line-clamp-2">{job.description}</p>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {job.requirements.slice(0, 4).map((req, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {req}
                          </Badge>
                        ))}
                        {job.requirements.length > 4 && (
                          <Badge variant="outline" className="text-xs">
                            +{job.requirements.length - 4} more
                          </Badge>
                        )}
                      </div>

                      <div className="flex space-x-3">
                        <Button 
                          className="flex-1"
                          onClick={() => handleApplyForJob(job._id)}
                          disabled={applying === job._id || appliedJobs.has(job._id)}
                          variant={appliedJobs.has(job._id) ? "secondary" : "default"}
                        >
                          {applying === job._id ? "Applying..." : 
                           appliedJobs.has(job._id) ? "Applied ✓" : "Apply Now"}
                        </Button>
                        <JobDetailsModal job={job} />
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredJobs.length === 0 && !loading && (
                  <Card>
                    <CardContent className="p-12 text-center">
                      <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
                      <p className="text-gray-600">
                        Try adjusting your search criteria or filters to find more opportunities.
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Job Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Popular Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Technology", count: 45 },
                    { name: "Marketing", count: 32 },
                    { name: "Finance", count: 28 },
                    { name: "Agriculture", count: 24 },
                    { name: "Healthcare", count: 19 },
                    { name: "Education", count: 16 },
                  ].map((category) => (
                    <div key={category.name} className="flex justify-between items-center">
                      <span className="text-sm text-gray-700">{category.name}</span>
                      <Badge variant="secondary">{category.count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Salary Ranges */}
            <Card>
              <CardHeader>
                <CardTitle>Salary Ranges</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    "Under 300,000 RWF",
                    "300,000 - 500,000 RWF",
                    "500,000 - 800,000 RWF",
                    "800,000 - 1,200,000 RWF",
                    "Above 1,200,000 RWF",
                  ].map((range) => (
                    <label key={range} className="flex items-center space-x-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-sm text-gray-700">{range}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Job Alerts */}
            <Card>
              <CardHeader>
                <CardTitle>Job Alerts</CardTitle>
                <CardDescription>Get notified about new jobs matching your criteria</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">Create Job Alert</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
