const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/jobmatch_rwanda');
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

// User Schema (matching the existing User model)
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['jobseeker', 'employer'], default: 'jobseeker' },
  profile: {
    phone: String,
    location: String,
    bio: String,
    skills: [String],
    experience: String,
    education: String,
    resumeUrl: String,
  },
  companyInfo: {
    companyName: String,
    companySize: String,
    industry: String,
    website: String,
    description: String,
  },
  isVerified: { type: Boolean, default: false },
  passwordResetToken: String,
  passwordResetExpires: Date,
}, {
  timestamps: true,
});

const User = mongoose.model('User', userSchema);

const createDemoUsers = async () => {
  try {
    console.log('🔄 Creating demo users...');

    // Hash password
    const hashedPassword = await bcrypt.hash('password123', 12);

    // Demo Job Seeker
    const jobSeeker = {
      name: 'Demo Job Seeker',
      email: 'jobseeker@demo.com',
      password: hashedPassword,
      role: 'jobseeker',
      profile: {
        phone: '+250 788 123 456',
        location: 'Kigali, Rwanda',
        bio: 'Experienced software developer looking for new opportunities in Rwanda.',
        skills: ['JavaScript', 'React', 'Node.js', 'Python', 'MongoDB'],
        experience: '3 years of full-stack development experience',
        education: 'Bachelor of Computer Science - University of Rwanda',
      },
      isVerified: true,
    };

    // Demo Employer
    const employer = {
      name: 'Demo Employer',
      email: 'employer@demo.com',
      password: hashedPassword,
      role: 'employer',
      companyInfo: {
        companyName: 'Tech Rwanda Ltd',
        companySize: '50-100 employees',
        industry: 'Technology',
        website: 'https://techrwanda.com',
        description: 'Leading technology company in Rwanda providing innovative software solutions.',
      },
      profile: {
        phone: '+250 788 987 654',
        location: 'Kigali, Rwanda',
        bio: 'HR Manager at Tech Rwanda Ltd, passionate about connecting talent with opportunities.',
      },
      isVerified: true,
    };

    // Check if users already exist
    const existingJobSeeker = await User.findOne({ email: 'jobseeker@demo.com' });
    const existingEmployer = await User.findOne({ email: 'employer@demo.com' });

    if (existingJobSeeker) {
      console.log('⚠️  Job seeker demo user already exists, updating...');
      await User.updateOne({ email: 'jobseeker@demo.com' }, jobSeeker);
    } else {
      await User.create(jobSeeker);
      console.log('✅ Job seeker demo user created');
    }

    if (existingEmployer) {
      console.log('⚠️  Employer demo user already exists, updating...');
      await User.updateOne({ email: 'employer@demo.com' }, employer);
    } else {
      await User.create(employer);
      console.log('✅ Employer demo user created');
    }

    console.log('\n🎉 Demo users created successfully!');
    console.log('\nDemo Credentials:');
    console.log('Job Seeker: jobseeker@demo.com / password123');
    console.log('Employer: employer@demo.com / password123');
    
  } catch (error) {
    console.error('❌ Error creating demo users:', error);
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the script
const main = async () => {
  await connectDB();
  await createDemoUsers();
};

main();
