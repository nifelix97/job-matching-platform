"use client"

import type React from "react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api } from "@/lib/api"
import { Eye, EyeOff } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      console.log("🔍 Attempting login with:", { email: formData.email, password: "***" })
      console.log("🌐 API Base URL:", process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api")

      const data = await api.login(formData) as {
        success: boolean
        token?: string
        user?: { role: string }
        message?: string
      }
      console.log("✅ Login response:", data)

      if (data.success) {
        // Store authentication data
        localStorage.setItem("token", data.token || "")
        localStorage.setItem("user", JSON.stringify(data.user))

        console.log("🚀 Login successful, redirecting...")

        // Redirect based on user role
        if (data.user && data.user.role === "employer") {
          router.push("/employer/dashboard")
        } else {
          router.push("/dashboard")
        }
      } else {
        console.error("❌ Login failed:", data.message)
        setError(data.message || "Login failed")
      }
    } catch (err: any) {
      console.error("💥 Login error:", err)
      setError(err.message || "Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const fillDemoCredentials = (type: "jobseeker" | "employer") => {
    if (type === "jobseeker") {
      setFormData({
        email: "jobseeker@demo.com",
        password: "password123",
      })
    } else {
      setFormData({
        email: "employer@demo.com",
        password: "password123",
      })
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-yellow-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <img src="/youthconnect-logo.svg" alt="YouthConnect" className="h-16 w-auto" />
          </div>
          <CardTitle className="text-2xl">Welcome Back</CardTitle>
          <CardDescription>Sign in to your YouthConnect account</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <Link href="/auth/forgot-password" className="text-sm text-blue-600 hover:underline">
              Forgot your password?
            </Link>
            <div className="text-sm text-gray-600">
              Don't have an account?{" "}
              <Link href="/auth/register" className="text-blue-600 hover:underline">
                Sign up
              </Link>
            </div>
          </div>

          {/* Demo Credentials */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Try Demo Accounts:</h4>
            <div className="space-y-2">
              <Button
                type="button"
                variant="outline"
                className="w-full bg-transparent text-sm"
                onClick={() => fillDemoCredentials("jobseeker")}
              >
                Job Seeker Demo (jobseeker@demo.com)
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full bg-transparent text-sm"
                onClick={() => fillDemoCredentials("employer")}
              >
                Employer Demo (employer@demo.com)
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2">Password for both: password123</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
