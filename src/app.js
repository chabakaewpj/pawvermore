const path = require('path');
const express = require('express');
const helmet = require('helmet');
const { apiNotFound, errorHandler } = require('./middleware/errors');

const app = express();

app.set('trust proxy', 1); // one reverse proxy (Render etc.), so rate limits see real client IPs
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        'default-src': ["'self'"],
        'script-src': ["'self'", 'https://cdn.jsdelivr.net'],
        'style-src': ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net', 'https://fonts.googleapis.com'],
        'font-src': ["'self'", 'data:', 'https://cdn.jsdelivr.net', 'https://fonts.gstatic.com'],
        'img-src': ["'self'", 'data:', 'https:', 'http:'], // staff may paste any image URL
        'connect-src': ["'self'"],
        'upgrade-insecure-requests': null,
      },
    },
  })
);
app.use(express.json({ limit: '50kb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/pets', require('./routes/pets'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/users', require('./routes/users'));
app.use('/api/followups', require('./routes/followups'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api', require('./routes/misc'));
app.use('/api', apiNotFound);
app.use(errorHandler);

module.exports = app;
