import express, { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';
import { Db } from 'mongodb';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth middleware to all routes in this router
router.use(authenticateToken);

router.get('/', async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const teachers = await db.collection('teachers').find({}).toArray();
        // Remove password hash from response
        const sanitized = teachers.map(t => {
            const { password, ...rest } = t;
            return rest;
        });
        res.json(sanitized);
    } catch (err) {
        console.error('Failed to get teachers:', err);
        res.status(500).json({ error: 'Failed to retrieve teachers', details: err });
    }
});

// Create/Update teacher - Admin only
router.post('/', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const { id, name, email, password, department } = req.body;

    if (!name || !email) {
        return res.status(400).json({ error: 'Name & email required' });
    }

    try {
        const db: Db = req.db;
        if (id) {
            const update: any = { name, email, department };
            if (password) {
                update.password = await bcrypt.hash(password, 10);
            }

            const result = await db
                .collection('teachers')
                .updateOne({ id }, { $set: update });

            if (!result.matchedCount) {
                return res.status(404).json({ error: 'Teacher not found' });
            }

            res.json({ message: 'Teacher updated' });
        } else {
            if (!password) return res.status(400).json({ error: 'Password required for new teacher' });

            await db.collection('teachers').insertOne({
                id: uuidv4(),
                name,
                email,
                department,
                password: await bcrypt.hash(password, 10),
                createdAt: new Date()
            });
            res.status(201).json({ message: 'Teacher created' });
        }
    } catch (err) {
        console.error('Teacher save error:', err);
        res.status(500).json({ error: 'Teacher save failed' });
    }
});

router.delete('/:id', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const result = await db
            .collection('teachers')
            .deleteOne({ id: req.params.id });

        if (!result.deletedCount) {
            return res.status(404).json({ error: 'Teacher not found' });
        }

        res.json({ message: 'Teacher deleted' });
    } catch (err) {
        console.error('Failed to delete teacher:', err);
        res.status(500).json({ error: 'Failed to delete teacher' });
    }
});

export default router;
