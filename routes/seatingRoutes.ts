import express, { Request, Response } from 'express';
import { Db } from 'mongodb';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/:examId', async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const seating = await db.collection('seating').findOne({ examId: req.params.examId });
        if (!seating) {
            return res.status(404).json({ error: 'Seating arrangement not found' });
        }
        res.json(seating);
    } catch (err) {
        console.error('Failed to get seating:', err);
        res.status(500).json({ error: 'Failed to retrieve seating arrangement' });
    }
});

router.post('/', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const seating = req.body;

    if (!seating || !seating.examId) {
        return res.status(400).json({ error: 'Seating data must contain an examId' });
    }

    try {
        const db: Db = req.db;
        await db.collection('seating').updateOne(
            { examId: seating.examId },
            { $set: seating },
            { upsert: true }
        );
        res.status(200).json({ message: 'Seating arrangement saved' });
    } catch (err) {
        console.error('Seating save error:', err);
        res.status(500).json({ error: 'Failed to save seating arrangement' });
    }
});

export default router;
