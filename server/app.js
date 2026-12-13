import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import applicationRoutes from './routes/applicationRoutes.js';

// Builds the Express app without starting it, so tests can start it on any port.
const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

app.use('/api/applications', applicationRoutes);

// These two must stay last.
app.use(notFound);
app.use(errorHandler);

export default app;
