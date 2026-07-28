const express = require('express');
const { createJobRouter } = require('./routes/jobRoutes');

function createApp({ jobRepository, emailService, isSmtpConfigured, isDatabaseReady, corsOrigin = '*' }) {
  const app = express();
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', corsOrigin);
    res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  });
  app.use(express.json());

  app.get('/health', async (req, res, next) => {
    if (!isDatabaseReady()) {
      return res.json({ status: 'starting', database: 'connecting', smtpConfigured: isSmtpConfigured() });
    }
    try {
      return res.json({ status: 'ok', database: 'connected', jobs: await jobRepository.count(), smtpConfigured: isSmtpConfigured() });
    } catch (error) {
      return next(error);
    }
  });
  app.use('/api/jobs', createJobRouter({ jobRepository, emailService }));

  app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
      return res.status(400).json({ error: 'Request body must be valid JSON' });
    }
    if (error.code === 'DATABASE_NOT_READY') {
      return res.status(503).json({ error: 'Database is still connecting. Please retry shortly.' });
    }
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

module.exports = { createApp };
