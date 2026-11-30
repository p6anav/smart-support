import { Request, Response } from 'express';
import { ticketService as service } from '../services/ticket.service.js';
import { ticketRepository } from '../repositories/ticket.repository.js';
import { summarize } from '../services/dashboard.service.js';
import { analyzeTicket } from '../services/ai.service.js';
import { assignmentSchema, commentSchema, createTicketSchema, updateTicketSchema, statusSchema, querySchema, aiSchema } from '../validators/ticket.js';
const id = (req: Request) => String(req.params['id']);
export const controller = {
    list: async (req: Request, res: Response) => { res.json(await service.list(querySchema.parse(req.query))); },
    get: async (req: Request, res: Response) => { res.json(await service.get(id(req))); },
    create: async (req: Request, res: Response) => { res.status(201).json(await service.create(createTicketSchema.parse(req.body))); },
    update: async (req: Request, res: Response) => { res.json(await service.update(id(req), updateTicketSchema.parse(req.body))); },
    status: async (req: Request, res: Response) => { res.json(await service.update(id(req), statusSchema.parse(req.body))); },
    assignment: async (req: Request, res: Response) => { res.json(await service.update(id(req), assignmentSchema.parse(req.body))); },
    comment: async (req: Request, res: Response) => { res.status(201).json(await service.comment(id(req), commentSchema.parse(req.body).content)); },
    remove: async (req: Request, res: Response) => { await service.remove(id(req)); res.status(204).end(); },
    users: async (_req: Request, res: Response) => { res.json(await ticketRepository.users()); },
    dashboard: async (_req: Request, res: Response) => { res.json(summarize(await ticketRepository.all())); },
    ai: async (req: Request, res: Response) => { const input = aiSchema.parse(req.body); res.json(analyzeTicket(input.title, input.description)); },
};
