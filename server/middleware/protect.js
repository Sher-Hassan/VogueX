import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Reads "Authorization: Bearer <token>" and returns the token (or null)
const getToken = (req) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.split(' ')[1];
  return null;
};

// protect: the route needs a signed-in user.
// 1. read the token from the header
// 2. verify it with JWT_SECRET (checks the signature and the 7-day expiry)
// 3. load the user from MongoDB and attach it to req.user
// Any problem → 401 Unauthorized.
export const protect = async (req, res, next) => {
  const token = getToken(req);
  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    res.status(401);
    throw new Error('Not authorized, invalid or expired token');
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    res.status(401);
    throw new Error('Not authorized, user no longer exists');
  }

  req.user = user;
  next();
};

// optionalAuth: like protect, but never blocks the request.
// Used on public routes that show extra data to admins (e.g. hidden products).
export const optionalAuth = async (req, res, next) => {
  const token = getToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch {
      // invalid token on a public route: just continue as a guest
    }
  }
  next();
};
