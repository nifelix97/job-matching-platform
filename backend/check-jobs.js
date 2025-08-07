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

// Check what's in the jobs collection
const checkJobs = async () => {
  try {
    console.log('🔍 Checking jobs collection...');
    
    // Get all collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('📂 Available collections:', collections.map(c => c.name));
    
    // Check if jobs collection exists
    const jobsCollection = mongoose.connection.db.collection('jobs');
    const allJobs = await jobsCollection.find({}).toArray();
    
    console.log(`📊 Total jobs in database: ${allJobs.length}`);
    
    if (allJobs.length > 0) {
      console.log('\n📋 Job details:');
      allJobs.forEach((job, index) => {
        console.log(`${index + 1}. ${job.title} - ${job.company}`);
        console.log(`   isActive: ${job.isActive}`);
        console.log(`   employerId: ${job.employerId}`);
        console.log(`   created: ${job.createdAt}`);
        console.log('   ---');
      });
    } else {
      console.log('❌ No jobs found in database');
    }
    
  } catch (error) {
    console.error('❌ Error checking jobs:', error);
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the check
const main = async () => {
  console.log('🚀 Starting database check...');
  await connectDB();
  await checkJobs();
};

main().catch(console.error);
