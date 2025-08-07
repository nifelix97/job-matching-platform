"use client"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Briefcase, Download, Edit, Eye, FileText, Upload, User } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

export default function ResumePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState("")

  // Mock resume data
  const userResume = {
    filename: "john_doe_resume.pdf",
    uploadDate: "2024-01-15",
    size: "2.3 MB",
    status: "active"
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Check file type
      if (file.type !== "application/pdf" && !file.type.includes("word")) {
        setMessage("Please upload a PDF or Word document.")
        return
      }
      
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setMessage("File size must be less than 5MB.")
        return
      }
      
      setSelectedFile(file)
      setMessage("")
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)
    try {
      // Simulate upload
      await new Promise(resolve => setTimeout(resolve, 2000))
      setMessage("Resume uploaded successfully!")
      setSelectedFile(null)
    } catch (error) {
      setMessage("Upload failed. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Briefcase className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">JobMatch Rwanda</span>
            </Link>
            <nav className="hidden md:flex space-x-8">
              <Link href="/dashboard" className="text-gray-700 hover:text-blue-600">
                Dashboard
              </Link>
              <Link href="/jobs" className="text-gray-700 hover:text-blue-600">
                Jobs
              </Link>
              <Link href="/applications" className="text-gray-700 hover:text-blue-600">
                Applications
              </Link>
            </nav>
            <div className="flex items-center space-x-4">
              <Link href="/profile">
                <Button variant="outline" size="sm">
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Resume Management</h1>
          <p className="text-gray-600">
            Upload and manage your resume to apply for jobs quickly and efficiently.
          </p>
        </div>

        {message && (
          <Alert className="mb-6">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Current Resume */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Current Resume
              </CardTitle>
            </CardHeader>
            <CardContent>
              {userResume ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <FileText className="h-8 w-8 text-blue-600" />
                      <div>
                        <div className="font-medium">{userResume.filename}</div>
                        <div className="text-sm text-gray-500">
                          Uploaded on {new Date(userResume.uploadDate).toLocaleDateString()}
                        </div>
                        <div className="text-sm text-gray-500">{userResume.size}</div>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-green-600">
                      {userResume.status}
                    </Badge>
                  </div>

                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No resume uploaded yet</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upload New Resume */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="h-5 w-5 mr-2" />
                Upload New Resume
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-4" />
                  
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="resume-upload"
                  />
                  
                  <label
                    htmlFor="resume-upload"
                    className="cursor-pointer text-blue-600 hover:text-blue-500"
                  >
                    Choose file to upload
                  </label>
                  
                  <p className="text-sm text-gray-500 mt-2">
                    PDF, DOC, or DOCX up to 5MB
                  </p>
                </div>

                {selectedFile && (
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-blue-900">{selectedFile.name}</div>
                        <div className="text-sm text-blue-700">
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                        </div>
                      </div>
                      <Button 
                        onClick={handleUpload} 
                        disabled={uploading}
                        size="sm"
                      >
                        {uploading ? "Uploading..." : "Upload"}
                      </Button>
                    </div>
                  </div>
                )}

                <div className="text-sm text-gray-600">
                  <p className="font-medium mb-2">Tips for a great resume:</p>
                  <ul className="space-y-1">
                    <li>• Keep it to 1-2 pages maximum</li>
                    <li>• Use a clean, professional format</li>
                    <li>• Include relevant keywords for your industry</li>
                    <li>• Highlight your achievements with numbers</li>
                    <li>• Proofread for spelling and grammar</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Resume Builder */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Edit className="h-5 w-5 mr-2" />
              Resume Builder
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <div className="max-w-md mx-auto">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Create a Professional Resume
                </h3>
                <p className="text-gray-600 mb-6">
                  Don't have a resume? Use our built-in resume builder to create a professional 
                  resume that stands out to employers.
                </p>
                <Button className="w-full">
                  <Edit className="h-4 w-4 mr-2" />
                  Launch Resume Builder
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resume Analytics */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Resume Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">15</div>
                <div className="text-sm text-gray-600">Times Viewed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">8</div>
                <div className="text-sm text-gray-600">Applications Sent</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">3</div>
                <div className="text-sm text-gray-600">Interview Requests</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
