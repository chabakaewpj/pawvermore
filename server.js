const { port, mongoUri } = require('./src/config/env');
const connectDB = require('./src/config/db');
const app = require('./src/app');

connectDB(mongoUri)
  .then(() => app.listen(port, () => console.log(`Pawvermore running at http://localhost:${port}`)))
  .catch((err) => {
    console.error('Cannot connect to MongoDB:', err.message);
    process.exit(1);
  });
