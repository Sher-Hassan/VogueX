import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// Create a JWT that holds the user's id and role, valid for 7 days
const generateToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// Only send safe fields to the client (never the password)
const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// POST /api/auth/register  (public)
export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Name, email and password are required');
  }

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) {
    res.status(400);
    throw new Error('An account with this email already exists');
  }

  // role is not taken from the request: new accounts are always customers
  const user = await User.create({ name, email, password });
  res.status(201).json({ user: publicUser(user), token: generateToken(user) });
};

// POST /api/auth/login  (public)
export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  // password has select:false in the model, so ask for it explicitly here
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({ user: publicUser(user), token: generateToken(user) });
};

// GET /api/auth/me  (signed-in user)
export const getMe = async (req, res) => {
  res.json({ user: publicUser(req.user) });
};
