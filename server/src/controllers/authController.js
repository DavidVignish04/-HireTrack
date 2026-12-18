import { env } from '../config/env.js';
import { RevokedToken } from '../models/RevokedToken.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signAuthToken } from '../utils/jwt.js';
import { ensureDemoUserAndData } from '../utils/seedData.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, targetRole } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists', {
      code: 'EMAIL_EXISTS',
    });
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    name,
    email,
    passwordHash,
    ...(targetRole ? { targetRole } : {}),
  });

  const token = signAuthToken(user._id);

  res.status(201).json({
    success: true,
    data: {
      user: user.toJSON(),
      token,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password', {
      code: 'INVALID_CREDENTIALS',
    });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password', {
      code: 'INVALID_CREDENTIALS',
    });
  }

  const token = signAuthToken(user._id);

  res.json({
    success: true,
    data: {
      user: user.toJSON(),
      token,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  const { jti, exp } = req.auth || {};
  if (jti) {
    const expiresAt = exp
      ? new Date(exp * 1000)
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await RevokedToken.updateOne(
      { jti },
      { $setOnInsert: { jti, expiresAt } },
      { upsert: true }
    );
  }

  res.json({
    success: true,
    data: {
      message: 'Signed out successfully',
    },
  });
});

export const demoLogin = asyncHandler(async (_req, res) => {
  if (!env.demoEnabled) {
    throw new ApiError(403, 'Demo mode is disabled in this environment', {
      code: 'DEMO_DISABLED',
    });
  }

  const demoUser = await ensureDemoUserAndData({ reset: false });
  const token = signAuthToken(demoUser._id);

  res.json({
    success: true,
    data: {
      user: demoUser.toJSON(),
      token,
    },
  });
});

export const resetDemoData = asyncHandler(async (req, res) => {
  if (!env.demoEnabled) {
    throw new ApiError(403, 'Demo mode is disabled in this environment', {
      code: 'DEMO_DISABLED',
    });
  }

  if (!req.user?.isDemo || req.user.email !== env.demoEmail) {
    throw new ApiError(403, 'Demo reset is only available for the demo account', {
      code: 'FORBIDDEN',
    });
  }

  const demoUser = await ensureDemoUserAndData({ reset: true });

  res.json({
    success: true,
    data: {
      user: demoUser.toJSON(),
      message: 'Demo workspace data has been reset',
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: {
      user: req.user.toJSON(),
    },
  });
});
