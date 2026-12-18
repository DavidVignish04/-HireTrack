import { RevokedToken } from '../models/RevokedToken.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { verifyAuthToken } from '../utils/jwt.js';

export const requireAuth = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required', { code: 'AUTH_REQUIRED' });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    throw new ApiError(401, 'Authentication token is missing', { code: 'AUTH_REQUIRED' });
  }

  let decoded;
  try {
    decoded = verifyAuthToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired authentication token', {
      code: 'INVALID_TOKEN',
    });
  }

  if (decoded.jti) {
    const isRevoked = await RevokedToken.exists({ jti: decoded.jti });
    if (isRevoked) {
      throw new ApiError(401, 'Session has been signed out. Please sign in again.', {
        code: 'TOKEN_REVOKED',
      });
    }
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'User account no longer exists', {
      code: 'USER_NOT_FOUND',
    });
  }

  req.user = user;
  req.auth = decoded;
  next();
});
