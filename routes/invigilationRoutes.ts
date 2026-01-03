import express, { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Db } from 'mongodb';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/', async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const invigilations = await db.collection('invigilations').find({}).toArray();
        res.json(invigilations);
    } catch (err) {
        console.error('Failed to get invigilations:', err);
        res.status(500).json({ error: 'Failed to retrieve invigilations' });
    }
});

router.post('/', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const invigilation = req.body;
    try {
        const db: Db = req.db;
        await db.collection('invigilations').insertOne(invigilation);
        res.status(201).json({ message: 'Invigilation assigned' });
    } catch (err) {
        console.error('Invigilation assign error:', err);
        res.status(500).json({ error: 'Failed to assign invigilation' });
    }
});

router.post('/bulk', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const { assignments } = req.body;
    if (!Array.isArray(assignments)) {
        return res.status(400).json({ error: 'Request body must contain an array of assignments' });
    }
    try {
        const db: Db = req.db;
        // Clear existing assignments before bulk saving new ones.
        await db.collection('invigilations').deleteMany({});

        if (assignments.length > 0) {
            const bulkOperations = assignments.map((assignment: any) => ({
                insertOne: {
                    document: { ...assignment, _id: uuidv4() } // Ensure unique _id for new inserts
                },
            }));
            await db.collection('invigilations').bulkWrite(bulkOperations);
        }

        res.status(200).json({ message: 'Bulk invigilation assignments successful' });
    } catch (err) {
        console.error('Bulk invigilation save error:', err);
        res.status(500).json({ error: 'Failed to save invigilation assignments' });
    }
});

router.delete('/', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const result = await db.collection('invigilations').deleteMany({});
        res.status(200).json({
            message: `Deleted ${result.deletedCount} invigilation assignments`,
        });
    } catch (err) {
        console.error('Bulk invigilation delete error:', err);
        res.status(500).json({ error: 'Failed to delete invigilation assignments' });
    }
});

export default router;
