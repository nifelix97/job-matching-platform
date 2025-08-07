# JobMatch Rwanda - Job Matching Platform

A comprehensive job matching platform designed specifically for Rwandan youth, connecting talented job seekers with meaningful career opportunities.

## 🏗️ Architecture

This project consists of two main parts:
- **Frontend**: Next.js 14 with TypeScript and Tailwind CSS
- **Backend**: Node.js with Express, MongoDB, and TypeScript

## Features

### For Job Seekers
- **User Registration & Authentication**: Secure JWT-based authentication
- **Profile Management**: Complete profile creation with skills, experience, and education
- **Resume Upload**: Upload and manage resume documents
- **Job Search & Filtering**: Advanced search with location, job type, and keyword filters
- **Job Recommendations**: AI-powered job matching based on skills and preferences
- **Application Tracking**: Track application status and history
- **Job Alerts**: Get notified about new opportunities matching your criteria
- **Saved Jobs**: Bookmark interesting positions for later

### For Employers
- **Company Profiles**: Create detailed company profiles
- **Job Posting**: Post job opportunities with detailed requirements
- **Candidate Search**: Find qualified candidates based on skills and experience
- **Application Management**: Review and manage job applications
- **Analytics Dashboard**: Track job posting performance and candidate engagement

### General Features
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Real-time Notifications**: Stay updated with instant alerts
- **Secure Data Handling**: All user data is encrypted and securely stored
- **Multi-language Support**: Available in English and Kinyarwanda (planned)

## Technology Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe JavaScript
- **Tailwind CSS**: Utility-first CSS framework
- **shadcn/ui**: Modern UI component library
- **Lucide React**: Beautiful icons

### Backend
- **Node.js**: JavaScript runtime
- **Express**: Web framework for Node.js
- **MongoDB**: Document database
- **Mongoose**: MongoDB object modeling
- **TypeScript**: Type-safe JavaScript
- **JWT**: JSON Web Tokens for authentication
- **bcryptjs**: Password hashing
- **Multer**: Middleware for handling file uploads

## Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB (local or cloud)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone https://github.com/yourusername/jobmatch-rwanda.git
   cd jobmatch-rwanda
   \`\`\`

2. **Install all dependencies**
   \`\`\`bash
   npm run setup
   \`\`\`

3. **Set up environment variables**
   
   **Frontend (.env.local):**
   \`\`\`env
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   \`\`\`
   
   **Backend (backend/.env):**
   \`\`\`env
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:3000
   MONGODB_URI=mongodb://localhost:27017/jobmatch-rwanda
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
   \`\`\`

4. **Start MongoDB**
   \`\`\`bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud) - update MONGODB_URI accordingly
   \`\`\`

5. **Run the development servers**
   \`\`\`bash
   npm run dev
   \`\`\`
   
   This will start:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 📁 Project Structure

\`\`\`
jobmatch-rwanda/
├── app/                          # Next.js App Router (Frontend)
├── backend/                      # Node.js Backend
│   ├── src/
│   │   ├── controllers/          # Route controllers
│   │   ├── models/              # MongoDB models
│   │   ├── routes/              # API routes
│   │   ├── middleware/          # Custom middleware
│   │   ├── config/              # Database config
│   │   └── server.ts            # Express server
│   ├── package.json
│   └── tsconfig.json
├── components/                   # Reusable UI components
├── lib/                         # Utility functions & API client
├── package.json                 # Frontend dependencies
└── README.md
\`\`\`

## 🔧 Backend API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user profile

### Users
- `PUT /api/users/profile` - Update user profile
- `POST /api/users/profile/setup` - Setup job seeker profile
- `POST /api/users/employer/profile/setup` - Setup employer profile

### Jobs
- `GET /api/jobs` - Get all jobs with filters
- `GET /api/jobs/recommended` - Get recommended jobs
- `GET /api/jobs/employer` - Get employer's jobs
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs` - Create new job (employers only)
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job

### Applications
- `POST /api/applications` - Apply for a job
- `GET /api/applications/my` - Get user's applications
- `GET /api/applications/employer` - Get employer's applications
- `PUT /api/applications/:id/status` - Update application status

### File Uploads
- `POST /api/upload/resume` - Upload resume
- `POST /api/upload/logo` - Upload company logo

## 🗄️ Database Models

### User Model
\`\`\`typescript
{
  firstName: string;
  lastName: string;
  email: string;
  password: string; // hashed
  role: 'jobseeker' | 'employer';
  phone?: string;
  location?: string;
  profileCompleted: boolean;
  
  // Job seeker fields
  bio?: string;
  experience?: string;
  education?: string;
  skills?: string[];
  // ... more fields
  
  // Employer fields
  company?: {
    name: string;
    description: string;
    // ... more fields
  };
}
\`\`\`

### Job Model
\`\`\`typescript
{
  title: string;
  description: string;
  requirements: string[];
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship' | 'seasonal';
  salary: string;
  category: string;
  employerId: ObjectId;
  company: string;
  isActive: boolean;
  views: number;
  applicationsCount: number;
}
\`\`\`

### Application Model
\`\`\`typescript
{
  jobId: ObjectId;
  userId: ObjectId;
  employerId: ObjectId;
  status: 'pending' | 'interview' | 'accepted' | 'rejected';
  coverLetter?: string;
  resumeUrl?: string;
}
\`\`\`

## 🛠️ Development Scripts

\`\`\`bash
# Install all dependencies (frontend + backend)
npm run setup

# Run both frontend and backend in development
npm run dev

# Run only frontend
npm run dev:frontend

# Run only backend
npm run dev:backend

# Build for production
npm run build

# Start production servers
npm start
\`\`\`

## 🔐 Authentication Flow

1. User registers/logs in via frontend
2. Backend validates credentials and returns JWT token
3. Frontend stores token in localStorage
4. Token is sent with each API request in Authorization header
5. Backend middleware validates token and adds user info to request

## 📤 File Upload System

The platform supports file uploads for:
- **Resumes**: PDF, DOC, DOCX (max 5MB)
- **Company Logos**: PNG, JPG, JPEG, SVG (max 2MB)

Files are currently stored locally for demo purposes. In production, integrate with:
- AWS S3
- Cloudinary
- Google Cloud Storage

## 🚀 Deployment

### Frontend (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables:
   - `NEXT_PUBLIC_API_URL=https://your-backend-url.com/api`
4. Deploy

### Backend (Railway/Heroku/DigitalOcean)
1. Set up MongoDB Atlas (cloud database)
2. Configure environment variables
3. Deploy backend to your preferred platform
4. Update frontend API URL

## 🧪 Testing

\`\`\`bash
# Run frontend tests
npm test

# Run backend tests
cd backend && npm test
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support, email support@jobmatchrwanda.com or create an issue in the GitHub repository.

---

**Built with ❤️ for the youth of Rwanda**
