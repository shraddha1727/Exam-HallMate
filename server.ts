console.log('--- SERVER.TS IS RUNNING ---');
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { dbMiddleware } from './middleware/dbMiddleware.js'; // Note .js extension for ESM

// Import Routes
import authRoutes from './routes/authRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import examRoutes from './routes/examRoutes.js';
import seatingRoutes from './routes/seatingRoutes.js';
import invigilationRoutes from './routes/invigilationRoutes.js';

import { getDB } from './services/database.js'; // Import to start DB connection at boot

/* =======================
   Type Definitions
======================= */
import { Db } from 'mongodb';
declare global {
  namespace Express {
    interface Request {
      db: Db;
      user?: any; // Add user to Request type for auth middleware
    }
  }
}

/* =======================
   App Setup
======================= */
const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true }));

// Database Middleware
app.use(dbMiddleware);

/* =======================
   Routes
======================= */
app.use('/api/auth', authRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/seating', seatingRoutes);
app.use('/api/invigilations', invigilationRoutes);

/* =======================
   Health & 404
======================= */
/* =======================
   Static Files (Frontend)
======================= */
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from the build directory
app.use(express.static(path.join(__dirname, 'dist')));

/* =======================
   Health & 404
======================= */
app.get('/api/health', (_req, res) => res.send('OK'));

// Handle SPA routing: return index.html for any unknown non-API route
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ error: `No route for ${req.method} ${req.url}` });
  } else {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  }
});

/* =======================
   START SERVER
======================= */
(async () => {
  try {
    // warm up db connection
    await getDB();

    app.listen(port, () => {
      console.log(`✅ Server running on http://0.0.0.0:${port}`);
    });
  } catch (err) {
    console.error('Failed to connect to the database or start server:', err);
    process.exit(1);
  }
})();