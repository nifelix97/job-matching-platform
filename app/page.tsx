"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, MapPin, TrendingUp, Users } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function HomePage() {
  const [applying, setApplying] = useState<string | null>(null)
  const router = useRouter()

  const handleApplyForJob = async (jobId: string, jobTitle: string) => {
    try {
      setApplying(jobId)
      
      const token = localStorage.getItem("token")
      if (!token) {
        alert("Please log in to apply for jobs")
        router.push("/auth/login")
        return
      }

      const user = localStorage.getItem("user")
      if (user) {
        const userData = JSON.parse(user)
        if (userData.role === "employer") {
          alert("Employers cannot apply for jobs. Please switch to a job seeker account.")
          return
        }
      }

      // For the featured jobs on homepage, we'll redirect to the full jobs page
      // since these are example jobs, not real database entries
      alert(`To apply for ${jobTitle}, please visit our Jobs page where you can find real job listings.`)
      router.push("/jobs")
      
    } catch (err: any) {
      console.error("Error:", err)
      alert("Please visit our Jobs page to apply for real job listings.")
      router.push("/jobs")
    } finally {
      setApplying(null)
    }
  }

  const featuredJobs = [
    {
      id: "featured-1",
      title: "Software Developer",
      company: "Tech Rwanda Ltd",
      location: "Kigali",
      type: "Full-time",
      salary: "500,000 - 800,000 RWF",
      description: "Join our growing tech team to build innovative solutions for Rwanda's digital transformation.",
    },
    {
      id: "featured-2",
      title: "Marketing Coordinator",
      company: "Rwanda Tourism Board",
      location: "Kigali",
      type: "Full-time",
      salary: "400,000 - 600,000 RWF",
      description: "Help promote Rwanda as a premier tourist destination through digital marketing campaigns.",
    },
    {
      id: "featured-3",
      title: "Agricultural Specialist",
      company: "AgriTech Solutions",
      location: "Musanze",
      type: "Contract",
      salary: "350,000 - 500,000 RWF",
      description: "Support smallholder farmers with modern agricultural techniques and technology adoption.",
    },
  ]

  const stats = [
    { icon: Users, label: "Active Job Seekers", value: "15,000+" },
    { icon: Briefcase, label: "Job Opportunities", value: "2,500+" },
    { icon: TrendingUp, label: "Successful Matches", value: "8,200+" },
    { icon: MapPin, label: "Cities Covered", value: "30+" },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <img src="/youthconnect-logo.svg" alt="YouthConnect" className="h-10 w-auto" />
              <span className="text-xl font-bold text-gray-900">YouthConnect</span>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Link href="/jobs" className="text-gray-700 hover:text-blue-600">
                Jobs
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-blue-600">
                About
              </Link>
              <Link href="/contact" className="text-gray-700 hover:text-blue-600">
                Contact
              </Link>
            </nav>
            <div className="flex space-x-4">
              <Link href="/auth/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Find Your Dream Job in <span className="text-green-600">Rwanda</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            YouthConnect empowers young Rwandans to discover meaningful career opportunities and build their professional future
            in the land of a thousand hills.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/jobs">
              <Button size="lg" className="px-8 bg-green-600 hover:bg-green-700">
                Browse Jobs
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button variant="outline" size="lg" className="px-8">
                Post a Job
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <stat.icon className="h-12 w-12 text-blue-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Opportunities</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Discover exciting career opportunities across Rwanda. These are sample listings - 
              <Link href="/jobs" className="text-blue-600 hover:text-blue-800 font-medium ml-1">
                view all real jobs here
              </Link>
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {featuredJobs.map((job) => (
              <Card key={job.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <CardDescription className="text-blue-600 font-medium">
                        {job.company}
                      </CardDescription>
                    </div>
                    <Badge variant="secondary">{job.type}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-4 w-4 mr-2" />
                      {job.location}
                    </div>
                    <div className="text-green-600 font-semibold">{job.salary}</div>
                    <p className="text-gray-600 text-sm">{job.description}</p>
                    <Button 
                      className="w-full mt-4"
                      onClick={() => handleApplyForJob(job.id, job.title)}
                      disabled={applying === job.id}
                    >
                      {applying === job.id ? "Processing..." : "Apply Now"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/jobs">
              <Button variant="outline" size="lg">
                View All Jobs
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <img src="/youthconnect-logo.svg" alt="YouthConnect" className="h-8 w-auto" />
                <span className="text-xl font-bold">YouthConnect</span>
              </div>
              <p className="text-gray-300">
                Empowering Rwandan youth to connect with meaningful career opportunities.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">For Job Seekers</h3>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <Link href="/jobs" className="hover:text-white">
                    Browse Jobs
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="hover:text-white">
                    Profile
                  </Link>
                </li>
                <li>
                  <Link href="/applications" className="hover:text-white">
                    My Applications
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">For Employers</h3>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <Link href="/employer/jobs/post" className="hover:text-white">
                    Post a Job
                  </Link>
                </li>
                <li>
                  <Link href="/employer/dashboard" className="hover:text-white">
                    Employer Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-white">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <Link href="/about" className="hover:text-white">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 YouthConnect Rwanda. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
