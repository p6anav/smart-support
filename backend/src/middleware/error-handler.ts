import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../utils/errors.js';
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
    if (error instanceof ZodError) {
        res.status(422).json({ message: 'Validation failed', issues: error.issues });
        return;
    }
    if (error instanceof AppError) {
        res.status(error.status).json({ message: error.message });
        return;
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
        console.error('Database request failed:', error.code, error.message);
        const status = error.code === 'P2025' ? 404 : ['P2002', 'P2003'].includes(error.code) ? 409 : 500;
        res.status(status).json({ message: status === 404 ? 'Ticket not found' : status === 409 ? 'The data changed. Please retry.' : 'Database operation failed' });
        return;
    }
    if (error instanceof SyntaxError && 'body' in error) {
        res.status(400).json({ message: 'Invalid JSON body' });
        return;
    }
    if (typeof error === 'object' && error !== null && 'status' in error && error.status === 413) {
        res.status(413).json({ message: 'Request too large' });
        return;
    }
    console.error(error);
    res.status(500).json({ message: 'Unexpected server error. Please try again.' });
};
