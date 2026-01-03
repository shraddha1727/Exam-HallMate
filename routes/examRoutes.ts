import express, { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Db } from 'mongodb';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/', async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const exams = await db.collection('exams').find({}).toArray();
        res.json(exams);
    } catch (err) {
        console.error('Failed to get exams:', err);
        res.status(500).json({ error: 'Failed to retrieve exams' });
    }
});

// Create/Update exam - Admin only
router.post('/', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const { id, subjectCode, subjectName, examDate, startTime, endTime, branch, semester } = req.body;

    if (!subjectName || !examDate || !subjectCode) {
        return res.status(400).json({ error: 'Subject Name, Subject Code and Date are required' });
    }

    try {
        const db: Db = req.db;
        const examData = {
            subjectCode,
            subjectName,
            examDate,
            startTime,
            endTime,
            branch,
            semester,
            updatedAt: new Date()
        };

        if (id) {
            const result = await db.collection('exams').updateOne(
                { id },
                { $set: examData }
            );

            if (!result.matchedCount) {
                return res.status(404).json({ error: 'Exam not found' });
            }

            res.json({ message: 'Exam updated successfully' });
        } else {
            const newExam = {
                ...examData,
                id: uuidv4(),
                createdAt: new Date(),
            };

            await db.collection('exams').insertOne(newExam);

            res.status(201).json({ message: 'Exam created successfully' });
        }
    } catch (err) {
        console.error('Exam save error:', err);
        res.status(500).json({ error: 'Failed to save exam' });
    }
});

router.delete('/:id', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const { id } = req.params;

    try {
        const db: Db = req.db;
        const result = await db.collection('exams').deleteOne({ id });

        if (!result.deletedCount) {
            return res.status(404).json({ error: 'Exam not found' });
        }

        res.json({ message: 'Exam deleted successfully' });
    } catch (err) {
        console.error('Exam delete error:', err);
        res.status(500).json({ error: 'Failed to delete exam' });
    }
});

router.post('/bulk', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const { exams } = req.body;

    if (!Array.isArray(exams)) {
        return res.status(400).json({ error: 'Request body must contain an array of exams' });
    }

    try {
        const db: Db = req.db;
        const bulkOperations = exams.map((exam: any) => ({
            updateOne: {
                filter: { id: exam.id },
                update: { $set: exam },
                upsert: true,
            },
        }));

        if (bulkOperations.length > 0) {
            await db.collection('exams').bulkWrite(bulkOperations);
        }

        res.status(200).json({ message: 'Bulk exams upsert successful' });
    } catch (err) {
        console.error('Bulk exams upsert error:', err);
        res.status(500).json({ error: 'Failed to bulk upsert exams' });
    }
});

export default router;
