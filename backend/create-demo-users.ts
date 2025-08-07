import bcrypt from 'bcryptjs';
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

    // Check if users already exist and delete them first
    await User.deleteOne({ email: 'jobseeker@demo.com' });
    await User.deleteOne({ email: 'employer@demo.com' });
    console.log('🗑️  Removed any existing demo users');

    // Create new demo users
    await User.create(jobSeeker);
    console.log('✅ Job seeker demo user created');

    await User.create(employer);
    console.log('✅ Employer demo user created');

    console.log('\n🎉 Demo users created successfully!');
    console.log('\nDemo Credentials:');
    console.log('📧 Job Seeker: jobseeker@demo.com / password123');
    console.log('🏢 Employer: employer@demo.com / password123');
    console.log('\nYou can now use these credentials to log in!');
    
  } catch (error) {
    console.error('❌ Error creating demo users:', error);
    if (typeof error === 'object' && error !== null && 'code' in error && (error as any).code === 11000) {
      console.log('💡 Users might already exist. Try logging in with the credentials above.');
    }
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the script
const main = async () => {
  console.log('🚀 Starting demo user creation...');
  await connectDB();
  await createDemoUsers();
};

main().catch(console.error);
