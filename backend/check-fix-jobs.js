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

// Check and fix jobs
const checkAndFixJobs = async () => {
  try {
    console.log('🔍 Checking jobs for missing required fields...');
    
    const jobsCollection = mongoose.connection.db.collection('jobs');
    const allJobs = await jobsCollection.find({}).toArray();
    
    console.log(`📊 Total jobs: ${allJobs.length}`);
    
    let needsUpdate = 0;
    
    for (const job of allJobs) {
      const missing = [];
      if (!job.deadline) missing.push('deadline');
      if (!job.education) missing.push('education');
      if (!job.experience) missing.push('experience');
      
      if (missing.length > 0) {
        console.log(`❌ Job "${job.title}" missing: ${missing.join(', ')}`);
        needsUpdate++;
      }
    }
    
    if (needsUpdate > 0) {
      console.log(`\n🔧 Fixing ${needsUpdate} jobs with missing fields...`);
      
      const result = await jobsCollection.updateMany(
        { 
          $or: [
            { deadline: { $exists: false } },
            { education: { $exists: false } },
            { experience: { $exists: false } }
          ]
        },
        { 
          $set: {
            deadline: new Date('2025-12-31'),
            education: 'High school diploma or equivalent',
            experience: '1+ years'
          }
        }
      );
      
      console.log(`✅ Updated ${result.modifiedCount} jobs`);
    } else {
      console.log('✅ All jobs have required fields');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the script
const main = async () => {
  console.log('🚀 Starting job validation check...');
  await connectDB();
  await checkAndFixJobs();
};

main().catch(console.error);
