const mongoose = require('mongoose');

function apiNotFound(req, res) {
  res.status(404).json({ error: 'API endpoint not found' });
}

// Express 5 forwards errors thrown in async handlers here automatically.
function errorHandler(err, req, res, next) {
  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(', ') });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'That record already exists' });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Server error' : err.message });
}

module.exports = { apiNotFound, errorHandler };
