"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Briefcase, FileText, HelpCircle, Mail, MessageCircle, Phone, Search, Users } from "lucide-react"
import Link from "next/link"
import { useState } from "react"

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const faqCategories = [
    {
      title: "Getting Started",
      icon: Users,
      questions: [
        {
          question: "How do I create an account?",
          answer: "Click the 'Sign Up' button and choose whether you're a job seeker or employer. Fill in your details and verify your email to get started."
        },
        {
          question: "What's the difference between job seeker and employer accounts?",
          answer: "Job seeker accounts are free and allow you to apply for jobs, while employer accounts let you post jobs and manage applications."
        },
        {
          question: "How do I reset my password?",
          answer: "Click 'Forgot Password' on the login page and enter your email. We'll send you a reset link."
        }
      ]
    },
    {
      title: "For Job Seekers",
      icon: Search,
      questions: [
        {
          question: "How do I search for jobs?",
          answer: "Use the search bar on the jobs page to filter by location, salary, job type, and keywords."
        },
        {
          question: "How do I apply for a job?",
          answer: "Click on a job listing and press 'Apply Now'. Make sure your profile and resume are complete before applying."
        },
        {
          question: "Can I save jobs for later?",
          answer: "Yes! Click the bookmark icon on any job listing to save it to your favorites."
        },
        {
          question: "How do I upload my resume?",
          answer: "Go to your profile page and click 'Upload Resume'. We accept PDF, DOC, and DOCX files up to 5MB."
        }
      ]
    },
    {
      title: "For Employers",
      icon: Briefcase,
      questions: [
        {
          question: "How do I post a job?",
          answer: "Go to your employer dashboard and click 'Post New Job'. Fill in the job details and publish your listing."
        },
        {
          question: "How much does it cost to post a job?",
          answer: "We offer a free plan with 1 job posting per month, and paid plans starting at $99/month for more features."
        },
        {
          question: "How do I manage applications?",
          answer: "Go to your dashboard to view all applications. You can filter, sort, and communicate with candidates directly."
        },
        {
          question: "Can I edit a job after posting?",
          answer: "Yes, you can edit job details, update requirements, or close the posting from your employer dashboard."
        }
      ]
    }
  ]

  const supportOptions = [
    {
      title: "Live Chat",
      description: "Chat with our support team in real-time",
      icon: MessageCircle,
      availability: "9 AM - 6 PM (Mon-Fri)",
      action: "Start Chat"
    },
    {
      title: "Phone Support",
      description: "Speak directly with our support team",
      icon: Phone,
      availability: "+250 788 123 456",
      action: "Call Now"
    },
    {
      title: "Email Support",
      description: "Send us a detailed message",
      icon: Mail,
      availability: "support@jobmatchrwanda.com",
      action: "Send Email"
    }
  ]

  const filteredFAQs = faqCategories.map(category => ({
    ...category,
    questions: category.questions.filter(
      q => 
        q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(category => category.questions.length > 0)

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
              <Link href="/jobs" className="text-gray-700 hover:text-blue-600">
                Jobs
              </Link>
              <Link href="/about" className="text-gray-700 hover:text-blue-600">
                About
              </Link>
              <Link href="/pricing" className="text-gray-700 hover:text-blue-600">
                Pricing
              </Link>
              <Link href="/help" className="text-blue-600 font-medium">
                Help
              </Link>
            </nav>
            <div className="flex space-x-4">
              <Link href="/auth/login">
                <Button variant="outline">Login</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <HelpCircle className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-900 mb-4">How can we help you?</h1>
          <p className="text-xl text-gray-600 mb-8">
            Find answers to common questions or get in touch with our support team.
          </p>
          
          {/* Search */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                type="text"
                placeholder="Search for help articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-3 text-lg"
              />
            </div>
          </div>
        </div>

        {/* Quick Support Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {supportOptions.map((option, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <option.icon className="h-8 w-8 text-blue-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{option.title}</h3>
                <p className="text-gray-600 mb-4">{option.description}</p>
                <p className="text-sm text-gray-500 mb-4">{option.availability}</p>
                <Button variant="outline" className="w-full">
                  {option.action}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* FAQ Sections */}
        <div className="space-y-8">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-8">
            Frequently Asked Questions
          </h2>
          
          {(searchQuery ? filteredFAQs : faqCategories).map((category, categoryIndex) => (
            <Card key={categoryIndex}>
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <category.icon className="h-6 w-6 text-blue-600 mr-3" />
                  {category.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {category.questions.map((faq, faqIndex) => (
                    <div key={faqIndex} className="border-b border-gray-200 pb-4 last:border-b-0">
                      <h4 className="font-medium text-gray-900 mb-2">{faq.question}</h4>
                      <p className="text-gray-600">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Additional Resources */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-6 w-6 text-blue-600 mr-3" />
              Additional Resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Job Seeker Guides</h4>
                <ul className="space-y-2 text-gray-600">
                  <li>• <Link href="#" className="hover:text-blue-600">Writing an Effective Resume</Link></li>
                  <li>• <Link href="#" className="hover:text-blue-600">Interview Preparation Tips</Link></li>
                  <li>• <Link href="#" className="hover:text-blue-600">Salary Negotiation Guide</Link></li>
                  <li>• <Link href="#" className="hover:text-blue-600">Job Search Strategies</Link></li>
                </ul>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Employer Resources</h4>
                <ul className="space-y-2 text-gray-600">
                  <li>• <Link href="#" className="hover:text-blue-600">Writing Compelling Job Descriptions</Link></li>
                  <li>• <Link href="#" className="hover:text-blue-600">Effective Interview Techniques</Link></li>
                  <li>• <Link href="#" className="hover:text-blue-600">Building Your Employer Brand</Link></li>
                  <li>• <Link href="#" className="hover:text-blue-600">Managing Remote Teams</Link></li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Still Need Help */}
        <div className="mt-12 text-center">
          <Card className="max-w-2xl mx-auto bg-blue-50 border-blue-200">
            <CardContent className="p-8">
              <MessageCircle className="h-12 w-12 text-blue-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Still need help?</h3>
              <p className="text-gray-600 mb-6">
                Can't find what you're looking for? Our support team is here to help you succeed.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/contact">
                  <Button>Contact Support</Button>
                </Link>
                <Button variant="outline">
                  Schedule a Call
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
