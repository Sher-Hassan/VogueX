import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Health check: shows the API is up and whether MongoDB is connected
app.get('/api/health', async (req, res) => {
  await connectDB().catch(() => {}); // try to connect, but always answer
  // mongoose readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  res.json({
    status: 'ok',
    database: states[mongoose.connection.readyState] || 'unknown',
  });
});

// Every other API request waits until MongoDB is connected.
// (Needed on Vercel, where the server can start fresh for a request.)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(503); // 503 = service unavailable
    next(new Error('Database not reachable. Please try again in a moment.'));
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Errors: unknown routes → 404, then every error → { message }
app.use('/api', notFound);
app.use(errorHandler);

// Local development: start the server and connect to the database straight away.
// (On Vercel, Vercel runs the app itself; the middleware above connects.)
app.listen(PORT, () => {
  console.log(`VOGUEX API running on http://localhost:${PORT}`);
  connectDB().catch(() => {}); // the error is already logged in connectDB
});

// Vercel's Express support can use the app exported here
export default app;
