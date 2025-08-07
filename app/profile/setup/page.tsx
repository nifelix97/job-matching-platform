"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { User, Plus, X, ArrowRight, Upload, CheckCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { api } from "@/lib/api"

export default function ProfileSetupPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error">("error")
  const [user, setUser] = useState<any>(null)
  const [resumeUploaded, setResumeUploaded] = useState(false)
  const [resumeUploading, setResumeUploading] = useState(false)
  const router = useRouter()

  const [formData, setFormData] = useState({
    bio: "",
    experience: "",
    education: "",
    skills: [] as string[],
    portfolio: "",
    linkedin: "",
    github: "",
    expectedSalary: "",
    availability: "",
    preferredLocation: "",
  })
  const [newSkill, setNewSkill] = useState("")

  useEffect(() => {
    const userData = localStorage.getItem("user")
    const token = localStorage.getItem("token")

    if (userData && token) {
      setUser(JSON.parse(userData))
    } else {
      router.push("/auth/login")
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    try {
      console.log("Submitting profile setup:", formData)

      const data = await api.setupProfile(formData)
      console.log("Profile setup response:", data)

      if (data.success) {
        setMessage("Profile setup completed successfully!")
        setMessageType("success")

        // Update user data in localStorage
        const updatedUser = { ...user, ...data.user }
        localStorage.setItem("user", JSON.stringify(updatedUser))

        setTimeout(() => {
          router.push("/dashboard")
        }, 2000)
      } else {
        setMessage(data.message || "Failed to setup profile")
        setMessageType("error")
      }
    } catch (error: any) {
      console.error("Profile setup error:", error)
      setMessage(error.message || "Network error. Please try again.")
      setMessageType("error")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const addSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, newSkill.trim()],
      })
      setNewSkill("")
    }
  }

  const removeSkill = (skillToRemove: string) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter((skill) => skill !== skillToRemove),
    })
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setResumeUploading(true)
    setMessage("")

    try {
      console.log("Uploading resume:", file.name)

      const data = await api.uploadResume(file)
      console.log("Resume upload response:", data)

      if (data.success) {
        setResumeUploaded(true)
        setMessage("Resume uploaded successfully!")
        setMessageType("success")
      } else {
        setMessage(data.message || "Failed to upload resume")
        setMessageType("error")
      }
    } catch (error: any) {
      console.error("Resume upload error:", error)
      setMessage(error.message || "Network error during file upload. Please try again.")
      setMessageType("error")
    } finally {
      setResumeUploading(false)
    }
  }

  const nextStep = () => {
    if (step < 3) setStep(step + 1)
  }

  const prevStep = () => {
    if (step > 1) setStep(step - 1)
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <User className="h-12 w-12 text-blue-600" />
          </div>
          <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
          <div className="flex justify-center mt-4">
            <div className="flex space-x-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className={`w-3 h-3 rounded-full ${i <= step ? "bg-blue-600" : "bg-gray-300"}`} />
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {message && (
            <Alert className={`mb-6 ${messageType === "success" ? "border-green-200 bg-green-50" : ""}`}>
              <AlertDescription className={messageType === "success" ? "text-green-800" : ""}>
                {message}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {step === 1 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Tell us about yourself</h3>
                <div>
                  <Label htmlFor="bio">Professional Bio</Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    placeholder="Write a brief description about yourself, your career goals, and what makes you unique..."
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="experience">Work Experience</Label>
                  <Textarea
                    id="experience"
                    name="experience"
                    placeholder="Describe your work experience, including job titles, companies, and key achievements..."
                    value={formData.experience}
                    onChange={handleChange}
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="education">Education</Label>
                  <Textarea
                    id="education"
                    name="education"
                    placeholder="List your educational qualifications, degrees, certifications..."
                    value={formData.education}
                    onChange={handleChange}
                    rows={3}
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Skills & Preferences</h3>
                <div>
                  <Label>Skills</Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {skill}
                        <button type="button" onClick={() => removeSkill(skill)} className="ml-1 hover:text-red-600">
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a skill"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                    />
                    <Button type="button" onClick={addSkill} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="expectedSalary">Expected Salary (RWF)</Label>
                  <Input
                    id="expectedSalary"
                    name="expectedSalary"
                    placeholder="e.g., 500,000 - 800,000"
                    value={formData.expectedSalary}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label htmlFor="availability">Availability</Label>
                  <Select
                    value={formData.availability}
                    onValueChange={(value) => handleSelectChange("availability", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="When can you start?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="immediately">Immediately</SelectItem>
                      <SelectItem value="2weeks">2 weeks notice</SelectItem>
                      <SelectItem value="1month">1 month notice</SelectItem>
                      <SelectItem value="3months">3 months notice</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="preferredLocation">Preferred Work Location</Label>
                  <Select
                    value={formData.preferredLocation}
                    onValueChange={(value) => handleSelectChange("preferredLocation", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Where would you like to work?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kigali">Kigali</SelectItem>
                      <SelectItem value="butare">Butare</SelectItem>
                      <SelectItem value="gisenyi">Gisenyi</SelectItem>
                      <SelectItem value="ruhengeri">Ruhengeri</SelectItem>
                      <SelectItem value="remote">Remote</SelectItem>
                      <SelectItem value="anywhere">Anywhere in Rwanda</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Social Links & Portfolio</h3>
                <div>
                  <Label htmlFor="portfolio">Portfolio Website</Label>
                  <Input
                    id="portfolio"
                    name="portfolio"
                    placeholder="https://yourportfolio.com"
                    value={formData.portfolio}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label htmlFor="linkedin">LinkedIn Profile</Label>
                  <Input
                    id="linkedin"
                    name="linkedin"
                    placeholder="https://linkedin.com/in/yourprofile"
                    value={formData.linkedin}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label htmlFor="github">GitHub Profile</Label>
                  <Input
                    id="github"
                    name="github"
                    placeholder="https://github.com/yourusername"
                    value={formData.github}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label>Resume Upload</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    {resumeUploaded ? (
                      <div className="flex items-center justify-center text-green-600">
                        <CheckCircle className="h-8 w-8 mr-2" />
                        <span>Resume uploaded successfully!</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 mb-2">Upload your resume (optional)</p>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={handleFileUpload}
                          className="hidden"
                          id="resume-upload"
                          disabled={resumeUploading}
                        />
                        <label htmlFor="resume-upload">
                          <Button
                            variant="outline"
                            size="sm"
                            className="cursor-pointer bg-transparent"
                            disabled={resumeUploading}
                            type="button"
                          >
                            {resumeUploading ? "Uploading..." : "Choose File"}
                          </Button>
                        </label>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Supported formats: PDF, DOC, DOCX (Max 5MB)</p>
                </div>
              </div>
            )}

            <div className="flex justify-between pt-6">
              {step > 1 && (
                <Button type="button" variant="outline" onClick={prevStep} disabled={loading}>
                  Previous
                </Button>
              )}
              {step < 3 ? (
                <Button type="button" onClick={nextStep} className="ml-auto">
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button type="submit" disabled={loading} className="ml-auto">
                  {loading ? "Setting up..." : "Complete Setup"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
