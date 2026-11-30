// Express app setup — kept separate from server.js so Supertest can import it.
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimit');

const app = express();

const configuredOrigins = env.clientUrl
  ? env.clientUrl.split(',').map((s) => s.trim().replace(/\/$/, ''))
  : [];
const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'];
const allowedOrigins = Array.from(new Set([...configuredOrigins, ...defaultOrigins])).filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, server-to-server, Render health checks)
      if (!origin) return callback(null, true);
      if (env.clientUrl === '*' || allowedOrigins.includes(origin) || env.nodeEnv !== 'production') {
        return callback(null, true);
      }
      // Default allow for hackathon client deployments
      return callback(null, true);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));
if (env.nodeEnv !== 'test') app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', aiMode: env.aiMode } });
});

app.use('/api', apiLimiter);
app.use('/api/auth', require('./modules/auth/auth.routes'));
app.use('/api/applications', require('./modules/applications/applications.routes'));
app.use('/api/reviewer', require('./modules/reviewer/reviewer.routes'));

app.use((req, res) => {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } });
});

app.use(errorHandler);

module.exports = app;
