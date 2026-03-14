import dotenv from 'dotenv';
import express from 'express';
import session from 'express-session';
import pgSession from 'connect-pg-simple';
import cors from 'cors';
import cron from 'node-cron';

import prisma from './prisma.js';
import { attachUser, requireAuth, requireAdmin, requirePasswordChangeCleared } from './middleware/auth.js';
import { errorHandler } from './middleware/error.js';
import { applyMonthlyAccrual } from './services/accrual.js';
import { nowTz } from './utils/time.js';

import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import departmentsRouter from './routes/departments.js';
import attendanceRouter from './routes/attendance.js';
import leaveRouter from './routes/leave.js';
import overtimeRouter from './routes/overtime.js';
import balancesRouter from './routes/balances.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 4000);
const sessionSecret = process.env.SESSION_SECRET || 'dev-secret';
const sessionName = process.env.SESSION_NAME || 'attendance.sid';
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
const allowedOrigins = corsOrigin
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const PgSession = pgSession(session);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS_NOT_ALLOWED'), false);
    },
    credentials: true
  })
);
app.use(express.json());

app.use(
  session({
    store: new PgSession({
      conString: process.env.DATABASE_URL,
      createTableIfMissing: true
    }),
    name: sessionName,
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
);

app.use(attachUser);

app.get('/health', (req, res) => res.json({ ok: true }));

app.use('/auth', authRouter);

app.use('/api', requireAuth);
app.use('/api', requirePasswordChangeCleared);

app.use('/api/users', requireAdmin, usersRouter);
app.use('/api/departments', requireAdmin, departmentsRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/leave-requests', leaveRouter);
app.use('/api/overtime-requests', overtimeRouter);
app.use('/api/leave-balances', balancesRouter);

app.use(errorHandler);

async function runAccrual() {
  try {
    await applyMonthlyAccrual(prisma, nowTz());
  } catch (error) {
    console.error('Accrual job failed', error);
  }
}

cron.schedule('0 0 1 * *', runAccrual);
runAccrual();

app.listen(port, () => {
  console.log(`API listening on ${port}`);
});
