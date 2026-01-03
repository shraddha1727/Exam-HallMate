import express, { Request, Response } from 'express';
import { Db } from 'mongodb';
import { authenticateToken, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

// Allow read access to authenticated users (Teachers typically need to see students)
router.use(authenticateToken);

router.get('/all', async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const students = await db.collection('students').find({}).toArray();
        res.json(students);
    } catch (err) {
        console.error('Failed to get all students:', err);
        res.status(500).json({ error: 'Failed to retrieve all students' });
    }
});

router.get('/', async (req: Request, res: Response) => {
    const { branch, semester, page = 1, limit = 10, searchTerm } = req.query;

    if (!branch || !semester) {
        return res.status(400).json({ error: 'Branch and semester are required' });
    }

    try {
        const db: Db = req.db;
        const pageNum = parseInt(page as string, 10);
        const limitNum = parseInt(limit as string, 10);
        const skip = (pageNum - 1) * limitNum;

        const query: any = {
            branch,
            semester: semester.toString(),
        };

        if (searchTerm) {
            query.$or = [
                { name: { $regex: searchTerm, $options: 'i' } },
                { enrollNo: { $regex: searchTerm, $options: 'i' } },
            ];
        }

        const students = await db.collection('students')
            .find(query)
            .skip(skip)
            .limit(limitNum)
            .toArray();

        const totalRecords = await db.collection('students').countDocuments(query);
        const totalPages = Math.ceil(totalRecords / limitNum);

        res.json({
            students,
            totalPages,
            totalRecords,
            currentPage: pageNum,
        });
    } catch (err) {
        console.error('Failed to get students:', err);
        res.status(500).json({ error: 'Failed to retrieve students' });
    }
});

router.get('/stats', async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const stats = await db.collection('students').aggregate([
            // Stage 1: Group by branch and semester to count students
            {
                $group: {
                    _id: {
                        branch: '$branch',
                        semester: '$semester'
                    },
                    studentCount: { $sum: 1 }
                }
            },
            // Stage 2: Sort by semester
            {
                $sort: {
                    '_id.semester': 1
                }
            },
            // Stage 3: Group by branch to create the semesters array
            {
                $group: {
                    _id: '$_id.branch',
                    semesters: {
                        $push: {
                            semester: '$_id.semester',
                            count: '$studentCount'
                        }
                    },
                    count: { $sum: '$studentCount' }
                }
            },
            // Stage 4: Project to the final format
            {
                $project: {
                    _id: 0,
                    name: '$_id',
                    count: '$count',
                    semesters: '$semesters'
                }
            },
            // Stage 5: Sort by branch name
            {
                $sort: {
                    name: 1
                }
            }
        ]).toArray();

        res.json(stats);
    } catch (err) {
        console.error('Failed to get student stats:', err);
        res.status(500).json({ error: 'Failed to retrieve student statistics' });
    }
});

// Write operations restricted to Admin
router.post('/bulk', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    const { students } = req.body;

    if (!Array.isArray(students)) {
        return res.status(400).json({ error: 'Request body must contain an array of students' });
    }

    try {
        const db: Db = req.db;
        const bulkOperations = students.map((student: any) => ({
            updateOne: {
                filter: { enrollNo: student.enrollNo },
                update: { $set: student },
                upsert: true,
            },
        }));

        const result = await db.collection('students').bulkWrite(bulkOperations);
        res.status(200).json({
            message: 'Bulk student upsert successful',
            upsertedCount: result.upsertedCount,
            modifiedCount: result.modifiedCount,
        });
    } catch (err) {
        console.error('Bulk student upsert error:', err);
        res.status(500).json({ error: 'Failed to bulk upsert students' });
    }
});

router.delete('/', requireRole(['SuperAdmin']), async (req: Request, res: Response) => {
    try {
        const db: Db = req.db;
        const result = await db.collection('students').deleteMany({});
        res.status(200).json({
            message: `Deleted ${result.deletedCount} students`,
        });
    } catch (err) {
        console.error('Bulk student delete error:', err);
        res.status(500).json({ error: 'Failed to delete students' });
    }
});

export default router;
