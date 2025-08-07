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

// Fix jobs by setting isActive: true
const fixJobs = async () => {
  try {
    console.log('🔧 Fixing jobs with missing isActive field...');
    
    const jobsCollection = mongoose.connection.db.collection('jobs');
    
    // Update all jobs to have isActive: true
    const result = await jobsCollection.updateMany(
      { isActive: { $exists: false } }, // Jobs without isActive field
      { $set: { isActive: true } }
    );
    
    console.log(`✅ Updated ${result.modifiedCount} jobs with isActive: true`);
    
    // Also update any jobs with isActive: undefined or null
    const result2 = await jobsCollection.updateMany(
      { $or: [{ isActive: null }, { isActive: undefined }] },
      { $set: { isActive: true } }
    );
    
    console.log(`✅ Updated ${result2.modifiedCount} additional jobs`);
    
    // Verify the fix
    const activeJobs = await jobsCollection.find({ isActive: true }).toArray();
    console.log(`📊 Total active jobs: ${activeJobs.length}`);
    
  } catch (error) {
    console.error('❌ Error fixing jobs:', error);
  } finally {
    mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
  }
};

// Run the fix
const main = async () => {
  console.log('🚀 Starting job fix...');
  await connectDB();
  await fixJobs();
};

main().catch(console.error);
