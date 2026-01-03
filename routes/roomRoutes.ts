import express, { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Db } from 'mongodb';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const rooms = await db.collection('rooms').find({}).toArray();
        res.json(rooms);
    } catch (err) {
        console.error('Failed to get rooms:', err);
        res.status(500).json({ error: 'Failed to retrieve rooms' });
    }
});

// Admin only write
router.post('/', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const { id, roomNumber, capacity, isActive } = req.body;

    if (!roomNumber || !capacity) {
        return res.status(400).json({ error: 'Room number and capacity are required' });
    }

    try {
        const db: Db = req.db;
        if (id) {
            const result = await db.collection('rooms').updateOne(
                { id },
                { $set: { roomNumber, capacity, isActive } }
            );

            if (!result.matchedCount) {
                return res.status(404).json({ error: 'Room not found' });
            }

            res.json({ message: 'Room updated' });
        } else {
            await db.collection('rooms').insertOne({
                id: uuidv4(),
                roomNumber,
                capacity,
                isActive,
                createdAt: new Date()
            });
            res.status(201).json({ message: 'Room created' });
        }
    } catch (err) {
        console.error('Room save error:', err);
        res.status(500).json({ error: 'Room save failed' });
    }
});

router.delete('/:id', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const result = await db
            .collection('rooms')
            .deleteOne({ id: req.params.id });

        if (!result.deletedCount) {
            return res.status(404).json({ error: 'Room not found' });
        }

        res.json({ message: 'Room deleted' });
    } catch (err) {
        console.error('Failed to delete room:', err);
        res.status(500).json({ error: 'Failed to delete room' });
    }
});

export default router;
