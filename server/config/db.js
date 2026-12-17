import mongoose from 'mongoose';

// Connects to MongoDB (Atlas) using MONGO_URI (server/.env locally, the
// Environment Variables settings on Vercel).
//
// Works for both ways the server runs:
//   - locally (npm run dev): one long-running process
//   - on Vercel: a "serverless function" that can start fresh for a request
// So we don't connect only once at start-up. Instead every API request
// calls connectDB() and waits for it (see server.js). The first call starts
// the connection; later calls reuse the same one, because `connecting` is
// kept in memory for as long as the process lives.
let connecting = null;

const connectDB = () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    return Promise.reject(new Error('MONGO_URI is not set (server/.env locally, Environment Variables on Vercel)'));
  }

  if (!connecting) {
    connecting = mongoose
      // Give up after 8 s instead of the default 30 s, so a blocked
      // connection shows a clear error before Vercel stops the function.
      .connect(uri, { serverSelectionTimeoutMS: 8000 })
      .then((conn) => {
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        // Forget the failed attempt so the next request tries again
        connecting = null;
        console.error(`MongoDB connection failed: ${error.message}`);
        throw error;
      });
  }
  return connecting;
};

export default connectDB;
