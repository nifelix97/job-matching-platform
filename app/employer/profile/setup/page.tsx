"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Building, ArrowRight, Upload, CheckCircle } from "lucide-react"
import { useRouter } from "next/navigation"

export default function EmployerSetupPage() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState<"success" | "error">("error")
  const [user, setUser] = useState<any>(null)
  const [logoUploaded, setLogoUploaded] = useState(false)
  const [logoUploading, setLogoUploading] = useState(false)
  const router = useRouter()

  const [formData, setFormData] = useState({
    companyName: "",
    companyDescription: "",
    industry: "",
    companySize: "",
    website: "",
    companyLocation: "",
    contactPerson: "",
    contactEmail: "",
    contactPhone: "",
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    const token = localStorage.getItem("token")

    if (userData && token) {
      const parsedUser = JSON.parse(userData)
      setUser(parsedUser)
      setFormData((prev) => ({
        ...prev,
        contactEmail: parsedUser.email,
        contactPerson: `${parsedUser.firstName} ${parsedUser.lastName}`,
        contactPhone: parsedUser.phone || "",
      }))
    } else {
      router.push("/auth/login")
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    try {
      console.log("Submitting employer profile setup:", formData)

      const response = await fetch("/api/employer/profile/setup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(formData),
      })

      console.log("Employer profile setup response status:", response.status)

      // Check if response is JSON
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text()
        console.error("Non-JSON response:", text)
        setMessage("Server error. Please try again.")
        setMessageType("error")
        return
      }

      const data = await response.json()
      console.log("Employer profile setup response:", data)

      if (data.success) {
        setMessage("Company profile setup completed successfully!")
        setMessageType("success")

        // Update user data in localStorage
        const updatedUser = { ...user, ...data.user }
        localStorage.setItem("user", JSON.stringify(updatedUser))

        setTimeout(() => {
          router.push("/employer/dashboard")
        }, 2000)
      } else {
        setMessage(data.message || "Failed to setup company profile")
        setMessageType("error")
      }
    } catch (error) {
      console.error("Employer profile setup error:", error)
      setMessage("Network error. Please try again.")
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

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLogoUploading(true)
    setMessage("")

    // Mock logo upload (in production, implement actual file upload)
    setTimeout(() => {
      setLogoUploaded(true)
      setLogoUploading(false)
      setMessage("Company logo uploaded successfully!")
      setMessageType("success")
    }, 1500)
  }

  const nextStep = () => {
    if (step < 2) setStep(step + 1)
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
            <Building className="h-12 w-12 text-blue-600" />
          </div>
          <CardTitle className="text-2xl">Setup Your Company Profile</CardTitle>
          <div className="flex justify-center mt-4">
            <div className="flex space-x-2">
              {[1, 2].map((i) => (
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
                <h3 className="text-lg font-semibold">Company Information</h3>
                <div>
                  <Label htmlFor="companyName">Company Name</Label>
                  <Input
                    id="companyName"
                    name="companyName"
                    placeholder="Your Company Name"
                    value={formData.companyName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="companyDescription">Company Description</Label>
                  <Textarea
                    id="companyDescription"
                    name="companyDescription"
                    placeholder="Tell us about your company, mission, and values..."
                    value={formData.companyDescription}
                    onChange={handleChange}
                    rows={4}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="industry">Industry</Label>
                  <Select value={formData.industry} onValueChange={(value) => handleSelectChange("industry", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your industry" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="technology">Technology</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                      <SelectItem value="healthcare">Healthcare</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="agriculture">Agriculture</SelectItem>
                      <SelectItem value="manufacturing">Manufacturing</SelectItem>
                      <SelectItem value="retail">Retail</SelectItem>
                      <SelectItem value="tourism">Tourism</SelectItem>
                      <SelectItem value="construction">Construction</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="companySize">Company Size</Label>
                  <Select
                    value={formData.companySize}
                    onValueChange={(value) => handleSelectChange("companySize", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select company size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-10">1-10 employees</SelectItem>
                      <SelectItem value="11-50">11-50 employees</SelectItem>
                      <SelectItem value="51-200">51-200 employees</SelectItem>
                      <SelectItem value="201-500">201-500 employees</SelectItem>
                      <SelectItem value="500+">500+ employees</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="website">Company Website</Label>
                  <Input
                    id="website"
                    name="website"
                    placeholder="https://yourcompany.com"
                    value={formData.website}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <Label htmlFor="companyLocation">Company Location</Label>
                  <Select
                    value={formData.companyLocation}
                    onValueChange={(value) => handleSelectChange("companyLocation", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select company location" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kigali">Kigali</SelectItem>
                      <SelectItem value="butare">Butare</SelectItem>
                      <SelectItem value="gisenyi">Gisenyi</SelectItem>
                      <SelectItem value="ruhengeri">Ruhengeri</SelectItem>
                      <SelectItem value="gitarama">Gitarama</SelectItem>
                      <SelectItem value="byumba">Byumba</SelectItem>
                      <SelectItem value="cyangugu">Cyangugu</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Contact Information</h3>
                <div>
                  <Label htmlFor="contactPerson">Contact Person</Label>
                  <Input
                    id="contactPerson"
                    name="contactPerson"
                    placeholder="Full Name"
                    value={formData.contactPerson}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    name="contactEmail"
                    type="email"
                    placeholder="contact@company.com"
                    value={formData.contactEmail}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="contactPhone">Contact Phone</Label>
                  <Input
                    id="contactPhone"
                    name="contactPhone"
                    placeholder="+250 xxx xxx xxx"
                    value={formData.contactPhone}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <Label>Company Logo</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    {logoUploaded ? (
                      <div className="flex items-center justify-center text-green-600">
                        <CheckCircle className="h-8 w-8 mr-2" />
                        <span>Company logo uploaded successfully!</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600 mb-2">Upload company logo (optional)</p>
                        <input
                          type="file"
                          accept=".png,.jpg,.jpeg,.svg"
                          onChange={handleLogoUpload}
                          className="hidden"
                          id="logo-upload"
                          disabled={logoUploading}
                        />
                        <label htmlFor="logo-upload">
                          <Button
                            variant="outline"
                            size="sm"
                            className="cursor-pointer bg-transparent"
                            disabled={logoUploading}
                            type="button"
                          >
                            {logoUploading ? "Uploading..." : "Choose File"}
                          </Button>
                        </label>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Supported formats: PNG, JPG, JPEG, SVG (Max 2MB)</p>
                </div>
              </div>
            )}

            <div className="flex justify-between pt-6">
              {step > 1 && (
                <Button type="button" variant="outline" onClick={prevStep} disabled={loading}>
                  Previous
                </Button>
              )}
              {step < 2 ? (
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
