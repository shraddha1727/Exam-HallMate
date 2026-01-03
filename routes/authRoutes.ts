import express, { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { Db } from 'mongodb';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-this-in-production';

/* =======================
   AUTH LOGIN
======================= */
router.post('/login', async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email & password required' });
    }

    try {
        const db: Db = req.db; // From dbMiddleware
        let user = await db.collection('admins').findOne({ email });
        let role = 'SuperAdmin';

        if (!user) {
            user = await db.collection('teachers').findOne({ email });
            role = 'Teacher';
        }

        if (!user || !user.password) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, email: user.email, role },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).send('Login failed');
    }
});

/* =======================
   USER REGISTER (Admin Only - but typically public for setup, keeping as is but maybe later secure it)
   Currently in server.ts it was public. Ideally should be protected or for dev only.
======================= */
router.post('/register', async (req: Request, res: Response) => {
    // Ideally this should be protected or controlled. 
    // Leaving it open for now as per original code but extracted.
    const { role, email, password, name, department } = req.body;

    if (!email || !password || !name) {
        return res.status(400).json({ error: 'Required fields missing' });
    }

    try {
        const hashed = await bcrypt.hash(password, 10);
        const db: Db = req.db;

        if (role === 'Admin') {
            await db.collection('admins').insertOne({
                id: uuidv4(),
                name,
                email,
                password: hashed,
                role: 'SuperAdmin',
                createdAt: new Date()
            });
        } else if (role === 'Staff') {
            await db.collection('teachers').insertOne({
                id: uuidv4(),
                name,
                email,
                department,
                password: hashed,
                createdAt: new Date()
            });
        } else {
            return res.status(400).json({ error: 'Invalid role' });
        }

        res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ error: 'Registration failed' });
    }
});

export default router;
