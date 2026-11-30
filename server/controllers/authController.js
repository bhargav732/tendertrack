
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { COOKIE_NAME } from '../middleware/auth.js';

const WEEK = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: WEEK,
  path: '/'
};

function sendToken(res, user, status = 200) {
  const token = jwt.sign(
    { id: user._id },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.status(status).json({ user: publicUser(user) });
}

export const publicUser = (u) => ({
  _id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  department: u.department,
  isActive: u.isActive,
  createdAt: u.createdAt
});

export async function register(req, res) {
  const isFirstUser = (await User.estimatedDocumentCount()) === 0;

  const user = await User.create({
    ...req.body,
    role: isFirstUser ? 'admin' : 'user'
  });

  sendToken(res, user, 201);
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been disabled. Contact an admin.');
  }

  sendToken(res, user);
}

export function logout(_req, res) {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
  });

  res.json({ message: 'Logged out' });
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function updateMe(req, res) {
  const { name, department, currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (newPassword) {
    if (!(await user.matchPassword(currentPassword))) {
      throw new ApiError(400, 'Current password is incorrect');
    }

    user.password = newPassword;
  }

  if (name !== undefined) user.name = name;
  if (department !== undefined) user.department = department;

  await user.save();

  res.json({ user: publicUser(user) });
}
