const mongoose = require('mongoose');
require('dotenv').config();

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

// Job Schema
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

// User Schema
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
        description: 'We are looking for an experienced software developer to join our growing team. You will be responsible for developing and maintaining web applications using modern technologies like React, Node.js, and MongoDB.',
        requirements: [
          '5+ years of software development experience',
          'Proficiency in JavaScript, React, and Node.js',
          'Experience with MongoDB or other NoSQL databases',
          'Knowledge of RESTful API development',
          'Strong communication skills in English'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Technology',
        salary: '800,000 - 1,200,000 RWF',
        company: 'Tech Rwanda Ltd',
        employerId: employer._id,
        experience: '5+ years',
        education: 'Bachelor\'s degree in Computer Science or related field',
        deadline: new Date('2025-03-15'),
        isActive: true,
        views: 45,
      },
      {
        title: 'Digital Marketing Specialist',
        description: 'Join our marketing team to help promote Rwanda as a premier tourist destination. You will develop and execute digital marketing campaigns across various platforms.',
        requirements: [
          '3+ years of digital marketing experience',
          'Proficiency in Google Ads, Facebook Ads, and social media platforms',
          'Experience with content creation and copywriting',
          'Knowledge of SEO and SEM best practices',
          'Fluency in English, French, and Kinyarwanda preferred'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Marketing',
        salary: '600,000 - 900,000 RWF',
        company: 'Rwanda Tourism Board',
        employerId: employer._id,
        experience: '3+ years',
        education: 'Bachelor\'s degree in Marketing, Communications, or related field',
        deadline: new Date('2025-03-10'),
        isActive: true,
        views: 32,
      },
      {
        title: 'Agricultural Extension Officer',
        description: 'Support smallholder farmers in adopting modern agricultural techniques and technologies. You will provide training, technical assistance, and help farmers improve their crop yields.',
        requirements: [
          'Degree in Agriculture, Agronomy, or related field',
          '2+ years of experience in agricultural extension',
          'Knowledge of modern farming techniques and technologies',
          'Ability to work in rural areas and with diverse communities',
          'Proficiency in Kinyarwanda and English'
        ],
        location: 'Musanze',
        type: 'contract',
        category: 'Agriculture',
        salary: '500,000 - 700,000 RWF',
        company: 'AgriTech Solutions',
        employerId: employer._id,
        experience: '2+ years',
        education: 'Bachelor\'s degree in Agriculture, Agronomy, or related field',
        deadline: new Date('2025-03-20'),
        isActive: true,
        views: 28,
      },
      {
        title: 'Financial Analyst',
        description: 'Analyze financial data, prepare reports, and support strategic decision-making for our growing fintech company. Strong analytical skills and attention to detail are essential.',
        requirements: [
          'Bachelor\'s degree in Finance, Economics, or Accounting',
          '2-4 years of financial analysis experience',
          'Proficiency in Excel, financial modeling, and data analysis',
          'Knowledge of financial statements and accounting principles',
          'Strong analytical and problem-solving skills'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Finance',
        salary: '700,000 - 1,000,000 RWF',
        company: 'Rwanda Fintech Solutions',
        employerId: employer._id,
        experience: '2-4 years',
        education: 'Bachelor\'s degree in Finance, Economics, or Accounting',
        deadline: new Date('2025-03-25'),
        isActive: true,
        views: 38,
      },
      {
        title: 'Customer Service Representative',
        description: 'Provide excellent customer support via phone, email, and chat. You will help customers with inquiries, resolve issues, and ensure customer satisfaction.',
        requirements: [
          'High school diploma or equivalent',
          '1+ years of customer service experience',
          'Excellent verbal and written communication skills',
          'Proficiency in English and Kinyarwanda',
          'Basic computer skills and familiarity with CRM systems'
        ],
        location: 'Kigali',
        type: 'full-time',
        category: 'Customer Service',
        salary: '350,000 - 450,000 RWF',
        company: 'Rwanda Call Center',
        employerId: employer._id,
        experience: '1+ years',
        education: 'High school diploma or equivalent',
        deadline: new Date('2025-03-30'),
        isActive: true,
        views: 67,
      }
    ];

    // Clear existing demo jobs
    const deleteResult = await Job.deleteMany({ employerId: employer._id });
    console.log(`🗑️  Cleared ${deleteResult.deletedCount} existing demo jobs`);

    // Create new jobs
    const createdJobs = await Job.insertMany(sampleJobs);
    console.log(`✅ Created ${createdJobs.length} sample jobs`);

    console.log('\n🎉 Sample jobs created successfully!');
    console.log('\n📋 Created Jobs:');
    createdJobs.forEach((job, index) => {
      console.log(`${index + 1}. ${job.title} - ${job.company} (${job.location})`);
    });
    
    console.log('\n🌐 You can now see these jobs at:');
    console.log('📱 Job Seekers: http://localhost:3000/jobs');
    console.log('🏢 Employers: http://localhost:3000/employer/jobs');
    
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
