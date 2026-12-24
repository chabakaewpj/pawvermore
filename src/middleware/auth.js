const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

const signToken = (user) =>
  jwt.sign({ sub: user.id }, jwtSecret, { algorithm: 'HS256', expiresIn: jwtExpiresIn });

// Authentication: verify the Bearer token, then load the user from the database
// so that role changes and deleted accounts take effect immediately.
async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in');

  let payload;
  try {
    payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Session expired, please log in again');
  }

  req.user = await User.findById(payload.sub);
  if (!req.user) throw new HttpError(401, 'Account no longer exists');
  next();
}

// Authorization: allow only the listed roles.
const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new HttpError(403, 'You do not have permission');
  next();
};

const isStaff = (user) => user.role === 'admin' || user.role === 'staff';

module.exports = { signToken, requireAuth, requireRole, isStaff };
