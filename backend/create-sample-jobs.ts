import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Load environment variables
dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/jobmatch_rwanda';
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Job Schema (matching the existing Job model)
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [String],
  location: { type: String, required: true },
  type: { type: String, enum: ['full-time', 'part-time', 'contract', 'internship'], required: true },
  category: { type: String, required: true },
  salary: { type: String, required: true },
  company: { type: String, required: true },
  employerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'draft', 'closed'], default: 'active' },
  applicationsCount: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  postedAt: { type: Date, default: Date.now },
}, {
  timestamps: true,
});

const Job = mongoose.model('Job', jobSchema);

// User Schema to find employer IDs
const userSchema = new mongoose.Schema({
  firstName: String,
  lastName: String,
  email: String,
  role: String,
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const createSampleJobs = async () => {
  try {
    console.log('🔄 Creating sample jobs...');

    // Find the employer demo user
    const employer = await User.findOne({ email: 'employer@demo.com' });
    if (!employer) {
      console.error('❌ Employer demo user not found. Please create it first.');
      return;
    }

    console.log('✅ Found employer:', employer.email);

    // Sample jobs data
    const sampleJobs = [
      {
        title: 'Senior Software Developer',
        description: 'We are looking for an experienced software developer to join our growing team. You will be responsible for developing and maintaining web applications using modern technologies like React, Node.js, and MongoDB. The ideal candidate should have strong problem-solving skills and experience with agile development methodologies.',
        requirements: [
          '5+ years of software development experience',
          'Proficiency in JavaScript, React, and Node.js',
          'Experience with MongoDB or other NoSQL databases',
          'Knowledge of RESTful API development',
          'Familiarity with Git version control',
          'Strong communication skills in English',
          'Bachelor\'s degree in Computer Science or related field'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Technology',
        salary: '800,000 - 1,200,000 RWF',
        company: 'Tech Rwanda Ltd',
        employerId: employer._id,
        status: 'active',
        views: 45,
      },
      {
        title: 'Digital Marketing Specialist',
        description: 'Join our marketing team to help promote Rwanda as a premier tourist destination. You will develop and execute digital marketing campaigns across various platforms, create engaging content, and analyze campaign performance. This role requires creativity, analytical thinking, and a passion for showcasing Rwanda\'s beauty.',
        requirements: [
          '3+ years of digital marketing experience',
          'Proficiency in Google Ads, Facebook Ads, and social media platforms',
          'Experience with content creation and copywriting',
          'Knowledge of SEO and SEM best practices',
          'Analytical skills with Google Analytics',
          'Fluency in English, French, and Kinyarwanda preferred',
          'Degree in Marketing, Communications, or related field'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Marketing',
        salary: '600,000 - 900,000 RWF',
        company: 'Rwanda Tourism Board',
        employerId: employer._id,
        status: 'active',
        views: 32,
      },
      {
        title: 'Agricultural Extension Officer',
        description: 'Support smallholder farmers in adopting modern agricultural techniques and technologies. You will provide training, technical assistance, and help farmers improve their crop yields and income. This field-based role requires traveling to rural areas and working directly with farming communities.',
        requirements: [
          'Degree in Agriculture, Agronomy, or related field',
          '2+ years of experience in agricultural extension',
          'Knowledge of modern farming techniques and technologies',
          'Ability to work in rural areas and with diverse communities',
          'Strong interpersonal and communication skills',
          'Proficiency in Kinyarwanda and English',
          'Valid driver\'s license and willingness to travel'
        ],
        location: 'Musanze',
        type: 'contract',
        category: 'Agriculture',
        salary: '500,000 - 700,000 RWF',
        company: 'AgriTech Solutions',
        employerId: employer._id,
        status: 'active',
        views: 28,
      },
      {
        title: 'Financial Analyst',
        description: 'Analyze financial data, prepare reports, and support strategic decision-making for our growing fintech company. You will work with cross-functional teams to evaluate business performance, identify trends, and provide insights to drive growth. Strong analytical skills and attention to detail are essential.',
        requirements: [
          'Bachelor\'s degree in Finance, Economics, or Accounting',
          '2-4 years of financial analysis experience',
          'Proficiency in Excel, financial modeling, and data analysis',
          'Knowledge of financial statements and accounting principles',
          'Experience with financial software and databases',
          'Strong analytical and problem-solving skills',
          'Professional certification (CFA, CPA) is a plus'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Finance',
        salary: '700,000 - 1,000,000 RWF',
        company: 'Rwanda Fintech Solutions',
        employerId: employer._id,
        status: 'active',
        views: 38,
      },
      {
        title: 'Graphic Designer',
        description: 'Create visually appealing designs for digital and print media. You will work on branding projects, marketing materials, website graphics, and social media content. The ideal candidate should have a strong portfolio showcasing creativity and technical skills in design software.',
        requirements: [
          'Degree in Graphic Design, Visual Arts, or related field',
          '2+ years of professional design experience',
          'Proficiency in Adobe Creative Suite (Photoshop, Illustrator, InDesign)',
          'Strong portfolio demonstrating creative and technical skills',
          'Understanding of branding and visual identity principles',
          'Ability to work under tight deadlines',
          'Knowledge of web design principles is a plus'
        ],
        location: 'Kigali',
        type: 'part-time',
        category: 'Design',
        salary: '400,000 - 600,000 RWF',
        company: 'Creative Studio Rwanda',
        employerId: employer._id,
        status: 'active',
        views: 24,
      },
      {
        title: 'Project Manager',
        description: 'Lead and coordinate development projects from initiation to completion. You will work with stakeholders to define project scope, manage timelines and budgets, and ensure successful delivery. Experience with project management methodologies and tools is required.',
        requirements: [
          'Bachelor\'s degree in Project Management, Business, or related field',
          '3+ years of project management experience',
          'PMP certification or equivalent preferred',
          'Experience with project management tools (Jira, Trello, MS Project)',
          'Strong leadership and communication skills',
          'Ability to manage multiple projects simultaneously',
          'Experience in software development projects is a plus'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Management',
        salary: '900,000 - 1,300,000 RWF',
        company: 'Tech Rwanda Ltd',
        employerId: employer._id,
        status: 'active',
        views: 41,
      },
      {
        title: 'Data Scientist',
        description: 'Analyze complex datasets to extract insights and support data-driven decision making. You will build predictive models, create data visualizations, and work with various stakeholders to solve business problems using statistical and machine learning techniques.',
        requirements: [
          'Master\'s degree in Data Science, Statistics, or related field',
          '3+ years of experience in data analysis and modeling',
          'Proficiency in Python or R for data analysis',
          'Experience with SQL and database management',
          'Knowledge of machine learning algorithms and frameworks',
          'Strong statistical analysis and data visualization skills',
          'Experience with big data tools (Hadoop, Spark) is a plus'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Technology',
        salary: '1,000,000 - 1,500,000 RWF',
        company: 'Data Insights Rwanda',
        employerId: employer._id,
        status: 'active',
        views: 56,
      },
      {
        title: 'Customer Service Representative',
        description: 'Provide excellent customer support via phone, email, and chat. You will help customers with inquiries, resolve issues, and ensure customer satisfaction. This role requires patience, empathy, and strong communication skills.',
        requirements: [
          'High school diploma or equivalent',
          '1+ years of customer service experience',
          'Excellent verbal and written communication skills',
          'Proficiency in English and Kinyarwanda',
          'Basic computer skills and familiarity with CRM systems',
          'Patience and problem-solving abilities',
          'Ability to work in shifts including weekends'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Customer Service',
        salary: '350,000 - 450,000 RWF',
        company: 'Rwanda Call Center',
        employerId: employer._id,
        status: 'active',
        views: 67,
      }
    ];

    // Clear existing jobs (optional - remove this if you want to keep existing jobs)
    await Job.deleteMany({ employerId: employer._id });
    console.log('🗑️  Cleared existing demo jobs');

    // Create new jobs
    const createdJobs = await Job.insertMany(sampleJobs);
    console.log(`✅ Created ${createdJobs.length} sample jobs`);

    console.log('\n🎉 Sample jobs created successfully!');
    console.log('\n📋 Created Jobs:');
    createdJobs.forEach((job, index) => {
      console.log(`${index + 1}. ${job.title} - ${job.company} (${job.location})`);
    });
    
    console.log('\n🌐 You can now see these jobs at:');
    console.log('📱 Frontend: http://localhost:3000/jobs');
    console.log('🏢 Employer Dashboard: http://localhost:3000/employer/jobs');
    
  } catch (error) {
    console.error('❌ Error creating sample jobs:', error);
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the script
const main = async () => {
  console.log('🚀 Starting sample job creation...');
  await connectDB();
  await createSampleJobs();
};

main().catch(console.error);
