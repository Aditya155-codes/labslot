import jwt from 'jsonwebtoken';

const unauthorized = (message) => {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
};

export const verifyToken = (req, res, next) => {
  const authorization = req.headers.authorization;
  const [scheme, token] = authorization?.split(' ') ?? [];

  if (scheme !== 'Bearer' || !token) {
    return next(unauthorized('Authentication required'));
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error('JWT_SECRET is not configured'));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload || typeof payload !== 'object' || !payload.id || !payload.role) {
      return next(unauthorized('Invalid authentication token'));
    }

    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch {
    return next(unauthorized('Invalid or expired authentication token'));
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    const error = new Error('Admin access required');
    error.statusCode = 403;
    return next(error);
  }

  return next();
};

export const requireStudent = (req, res, next) => {
  if (req.user?.role !== 'student') {
    const error = new Error('Student access required');
    error.statusCode = 403;
    return next(error);
  }

  return next();
};
