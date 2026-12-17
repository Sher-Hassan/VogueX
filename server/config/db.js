import mongoose from 'mongoose';

// Connects to MongoDB (Atlas) using the MONGO_URI from server/.env.
// If the connection fails we log a clear message instead of crashing,
// so /api/health can still tell us the database is not reachable.
const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('MongoDB: MONGO_URI is not set. Add it to server/.env');
    return;
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
  }
};

export default connectDB;
