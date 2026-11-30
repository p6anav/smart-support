import { z } from 'zod';
export const categories = ['Technical Issue', 'Bug Report', 'Feature Request', 'Account Issue', 'General Support'] as const;
export const priorities = ['Low', 'Medium', 'High', 'Critical'] as const;
export const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'] as const;
export const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD').refine(v => {
    const d = new Date(v + 'T00:00:00.000Z');
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}, 'Invalid calendar date');
export const ticketFields = z.object({
    title: z.string().trim().min(3).max(160), description: z.string().trim().min(10).max(20000),
    category: z.enum(categories), priority: z.enum(priorities), status: z.enum(statuses),
    assignedUserId: z.uuid().nullable(), dueDate: dateOnly.nullable(),
}).strict();
export const createTicketSchema = ticketFields.extend({ status: z.enum(statuses).default('Open'),
    assignedUserId: z.uuid().nullable().default(null), dueDate: dateOnly.nullable().default(null),
}).refine(v => !v.dueDate || v.dueDate >= new Date().toISOString().slice(0, 10), { message: 'Due date must be today or later', path: ['dueDate'] });
export const updateTicketSchema = ticketFields.partial();
export const statusSchema = z.object({ status: z.enum(statuses) }).strict();
export const assignmentSchema = z.object({ assignedUserId: z.uuid().nullable() }).strict();
export const commentSchema = z.object({ content: z.string().trim().min(1).max(10000) }).strict();
export const aiSchema = z.object({ title: z.string().trim().min(3).max(160), description: z.string().trim().min(10).max(20000) }).strict();
export const querySchema = z.object({
    search: z.string().max(160).optional(), category: z.enum(categories).optional(), status: z.enum(statuses).optional(),
    priority: z.union([z.enum(priorities), z.literal('high-priority')]).optional(), assignedUserId: z.union([z.uuid(), z.literal('unassigned')]).optional(),
    dateFrom: dateOnly.optional(), dateTo: dateOnly.optional(),
    sort: z.enum(['createdAt', 'priority', 'status', 'updatedAt']).default('createdAt'),
    direction: z.enum(['asc', 'desc']).default('desc'),
}).refine(v => !v.dateFrom || !v.dateTo || v.dateFrom <= v.dateTo, 'Date range is reversed');
export type TicketInput = z.infer<typeof ticketFields>;
