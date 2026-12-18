import express from 'express';
import cors from 'cors';
import { testDatabaseConnection } from './config/db.js';
import problemRoutes from './routes/problemRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: FRONTEND_URL,
  })
);
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await testDatabaseConnection();
    return res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    return res.status(503).json({
      status: 'degraded',
      database: 'disconnected',
      error: error.code || error.message,
    });
  }
});

app.use('/api/problems', problemRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, async () => {
  console.log(`ReviseDSA API running at http://localhost:${PORT}`);
  try {
    await testDatabaseConnection();
    console.log('MySQL database connection established.');
  } catch (error) {
    console.warn(
      `Warning: Could not connect to MySQL (${error.code || error.message}). ` +
        'Check your backend/.env (or root .env) and make sure schema.sql has been run.'
    );
  }
});
