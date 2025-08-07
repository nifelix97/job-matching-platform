const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"

class ApiClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`

    const config: RequestInit = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    }

    // Add auth token if available
    const token = localStorage.getItem("token")
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      }
    }

    console.log(`API Request: ${options.method || 'GET'} ${url}`) // Debug log
    console.log('Request config:', { ...config, headers: { ...config.headers, Authorization: token ? '[TOKEN_PRESENT]' : '[NO_TOKEN]' } }) // Debug log

    try {
      const response = await fetch(url, config)

      console.log(`API Response: ${response.status} ${response.statusText}`) // Debug log

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        console.error('API Error:', errorData) // Debug log
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`)
      }

      const responseData = await response.json()
      console.log('API Response Data:', responseData) // Debug log
      return responseData
    } catch (error) {
      console.error("API request failed:", error)
      throw error
    }
  }

  // Auth endpoints
  async register(userData: any) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    })
  }

  async login(credentials: any) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    })
  }

  async forgotPassword(email: string) {
    return this.request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    })
  }

  async resetPassword(token: string, password: string) {
    return this.request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    })
  }

  async getProfile() {
    return this.request("/auth/profile")
  }

  // User endpoints
  async updateProfile(profileData: any) {
    return this.request("/users/profile", {
      method: "PUT",
      body: JSON.stringify(profileData),
    })
  }

  async setupProfile(profileData: any) {
    return this.request("/users/profile/setup", {
      method: "POST",
      body: JSON.stringify(profileData),
    })
  }

  async setupEmployerProfile(companyData: any) {
    return this.request("/users/employer/profile/setup", {
      method: "POST",
      body: JSON.stringify(companyData),
    })
  }

  // Job endpoints
  async getJobs(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : ""
    return this.request(`/jobs${queryString}`)
  }

  async getRecommendedJobs() {
    return this.request("/jobs/recommended")
  }

  async getJobById(id: string) {
    return this.request(`/jobs/${id}`)
  }

  async createJob(jobData: any) {
    return this.request("/jobs", {
      method: "POST",
      body: JSON.stringify(jobData),
    })
  }

  async updateJob(id: string, jobData: any) {
    return this.request(`/jobs/${id}`, {
      method: "PUT",
      body: JSON.stringify(jobData),
    })
  }

  async deleteJob(id: string) {
    return this.request(`/jobs/${id}`, {
      method: "DELETE",
    })
  }

  async getEmployerJobs() {
    return this.request("/jobs/employer")
  }

  // Application endpoints
  async applyForJob(applicationData: any) {
    return this.request("/applications", {
      method: "POST",
      body: JSON.stringify(applicationData),
    })
  }

  async getUserApplications() {
    return this.request("/applications/my")
  }

  async getEmployerApplications() {
    return this.request("/applications/employer")
  }

  // Upload endpoints
  async uploadResume(file: File) {
    const formData = new FormData()
    formData.append("resume", file)

    return this.request("/upload/resume", {
      method: "POST",
      headers: {
        // Remove Content-Type to let browser set it with boundary
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: formData,
    })
  }

  async uploadLogo(file: File) {
    const formData = new FormData()
    formData.append("logo", file)

    return this.request("/upload/logo", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: formData,
    })
  }
}

export const api = new ApiClient(API_BASE_URL)
