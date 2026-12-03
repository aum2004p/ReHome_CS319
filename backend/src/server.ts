import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import authRoutes from './routes/authRoutes';
import donationRoutes from './routes/donationRoutes';
import requestRoutes from './routes/requestRoutes';
import matchRoutes from './routes/matchRoutes';
import organizationRoutes from './routes/organizationRoutes';
import userRoutes from './routes/userRoutes';
import messageRoutes from './routes/messageRoutes';
import statsRoutes from './routes/statsRoutes';
import { errorHandler } from './middleware/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT ?? 3001;

// ─── Middlewares ─────────────────────────────────────────────
app.use(cors({
  origin: (origin, callback) => {
    const allowed = [
      'http://localhost:5173',
      'http://localhost:3000',
      'https://re-home-cs319-two.vercel.app',
    ];
    // allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    // allow any vercel.app subdomain for preview deployments
    if (allowed.includes(origin) || origin.endsWith('.vercel.app')) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// ─── Routes ──────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'ReHome API is running 🏠', timestamp: new Date().toISOString() });
});

app.use('/api/auth',          authRoutes);
app.use('/api/donations',     donationRoutes);
app.use('/api/requests',      requestRoutes);
app.use('/api/matches',       matchRoutes);
app.use('/api/organizations', organizationRoutes);
app.use('/api/users',         userRoutes);
app.use('/api/messages',      messageRoutes);
app.use('/api/stats',         statsRoutes);

// ─── 404 handler ─────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'ไม่พบ endpoint ที่ร้องขอ' });
});

// ─── Global error handler ────────────────────────────────────
app.use(errorHandler);

// ─── Start server ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🏠 ReHome API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});

export default app;
