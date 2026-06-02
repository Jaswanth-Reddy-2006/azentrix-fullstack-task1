import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aura-budget';
    
    // Check if we should use in-memory database
    if (mongoUri.startsWith('mongodb://127.0.0.1:27017') || mongoUri.startsWith('mongodb://localhost:27017')) {
      try {
        console.log('Attempting to start in-memory MongoDB server...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        mongoUri = mongoServer.getUri();
        console.log(`In-Memory MongoDB Server started at: ${mongoUri}`);
      } catch (memError) {
        console.log('Failed to load mongodb-memory-server, falling back to local MongoDB on port 27017.', memError.message);
      }
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
