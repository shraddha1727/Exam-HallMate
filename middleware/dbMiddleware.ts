import { Request, Response, NextFunction } from 'express';
import { getDB } from '../services/database.js';
import { Db } from 'mongodb';

// We need to manage the global DB connection somewhere or use the getDB promise caching.
// Since getDB caches the connection, we can just call it here.

export const dbMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const db = await getDB();
        req.db = db;
        next();
    } catch (error) {
        console.error('Database middleware error:', error);
        res.status(500).json({ error: 'Database connection failed' });
    }
};
