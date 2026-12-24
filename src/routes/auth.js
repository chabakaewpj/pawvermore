const router = require('express').Router();
const { rateLimit } = require('express-rate-limit');
const User = require('../models/User');
const Log = require('../models/Log');
const HttpError = require('../utils/HttpError');
const pick = require('../utils/pick');
const { signToken, requireAuth } = require('../middleware/auth');

// Slow down password guessing.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts, please try again later' },
});

const checkPasswordRule = (password) => {
  if (typeof password !== 'string' || password.length < 6 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password must be 6-72 characters');
  }
};

router.post('/register', limiter, async (req, res) => {
  const data = pick(req.body, ['name', 'email', 'phone']);
  checkPasswordRule(req.body?.password);
  if (!data.phone) throw new HttpError(400, 'Phone is required');
  data.passwordHash = await User.hashPassword(req.body.password);

  let user;
  try {
    user = await User.create(data); // role is always the schema default: customer
  } catch (err) {
    if (err.code === 11000) throw new HttpError(409, 'Email already registered');
    throw err;
  }
  await Log.add(`REGISTER: สมาชิกใหม่ ${user.name}`);
  res.status(201).json({ token: signToken(user), user });
});

router.post('/login', limiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(400, 'Email and password are required');
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await user.checkPassword(password))) {
    throw new HttpError(401, 'Invalid email or password');
  }
  res.json({ token: signToken(user), user });
});

router.get('/me', requireAuth, (req, res) => res.json(req.user));

router.put('/me', requireAuth, async (req, res) => {
  req.user.set(pick(req.body, ['name', 'phone', 'address']));
  await req.user.save();
  res.json(req.user);
});

module.exports = router;
