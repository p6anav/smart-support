import { Prisma } from '@prisma/client';
import { ticketRepository as repo, ticketInclude } from '../repositories/ticket.repository.js';
import { AppError } from '../utils/errors.js';
import { TicketInput, querySchema } from '../validators/ticket.js';
import { z } from 'zod';
const actorName = 'Workspace agent';
const weight: Record<string, number> = {Low: 0, Medium: 1, High: 2, Critical: 3, Open: 0, 'In Progress': 1, Resolved: 2, Closed: 3};
export class TicketService {
  async list(query: z.infer<typeof querySchema>) {
    const tickets = await repo.all();
    return tickets.filter(t => (!query.search || `${t.id} ${t.title}`.toLowerCase().includes(query.search.toLowerCase()))
      && (!query.category || t.category === query.category) && (!query.status || t.status === query.status)
      && (!query.priority || t.priority === query.priority)
      && (!query.assignedUserId || t.assignedUserId === (query.assignedUserId === 'unassigned' ? null : query.assignedUserId))
      && (!query.dateFrom || t.createdAt.toISOString().slice(0, 10) >= query.dateFrom)
      && (!query.dateTo || t.createdAt.toISOString().slice(0, 10) <= query.dateTo))
      .sort((a, b) => {
        const key = query.sort;
        const diff = key === 'priority' || key === 'status' ? (weight[a[key]] ?? 0) - (weight[b[key]] ?? 0) : +a[key] - +b[key];
        return diff * (query.direction === 'asc' ? 1 : -1);
      });
  }
  async get(id: string) {
    const ticket = await repo.find(id);
    if (!ticket) throw new AppError(404, 'Ticket not found');
    return ticket;
  }
  async validateUser(id: string | null | undefined) {
    if (id && !await repo.user(id)) throw new AppError(422, 'Assigned user does not exist');
  }
  async create(input: TicketInput) {
    await this.validateUser(input.assignedUserId);
    return repo.transaction(tx => tx.ticket.create({
      data: {...input, dueDate: input.dueDate ? new Date(input.dueDate + 'T00:00:00Z') : null,
        activities: {create: {actorName, type: 'CREATED', content: 'Created this ticket', metadata: {status: input.status}}}},
      include: ticketInclude,
    }));
  }
  async update(id: string, input: Partial<TicketInput>) {
    await this.validateUser(input.assignedUserId);
    return repo.transaction(async tx => {
      // A row lock serializes concurrent edits so audit previous values stay accurate.
      await tx.$queryRaw`SELECT id FROM tickets WHERE id = ${id} FOR UPDATE`;
      const previous = await tx.ticket.findUnique({where: {id}});
      if (!previous) throw new AppError(404, 'Ticket not found');
      if (input.dueDate && input.dueDate < new Date().toISOString().slice(0, 10)
        && input.dueDate !== previous.dueDate?.toISOString().slice(0, 10)) throw new AppError(422, 'A new due date must be today or later');
      const activities: Prisma.TicketActivityCreateWithoutTicketInput[] = [];
      const edits: Record<string, {previous: unknown; next: unknown}> = {};
      for (const [key, next] of Object.entries(input)) {
        const old = key === 'dueDate' ? previous.dueDate?.toISOString().slice(0, 10) ?? null : previous[key as keyof typeof previous];
        if (old === next) continue;
        if (key === 'status' || key === 'assignedUserId') {
          activities.push({actorName, type: key === 'status' ? 'STATUS_CHANGE' : 'ASSIGNMENT_CHANGE',
            content: key === 'status' ? `Changed status from ${old} to ${next}` : 'Changed ticket assignment',
            metadata: {previous: old, next} as Prisma.InputJsonObject});
        } else edits[key] = {previous: old, next};
      }
      if (Object.keys(edits).length) activities.push({actorName, type: 'UPDATED', content: `Updated ${Object.keys(edits).join(', ')}`, metadata: edits as Prisma.InputJsonObject});
      const {dueDate, ...rest} = input;
      return tx.ticket.update({where: {id}, data: {...rest,
        ...(dueDate !== undefined ? {dueDate: dueDate ? new Date(dueDate + 'T00:00:00Z') : null} : {}),
        updatedAt: new Date(), activities: {create: activities}}, include: ticketInclude});
    });
  }
  async comment(id: string, content: string) {
    return repo.transaction(async tx => {
      const found = await tx.ticket.findUnique({where: {id}});
      if (!found) throw new AppError(404, 'Ticket not found');
      return tx.ticket.update({where: {id}, data: {updatedAt: new Date(), activities: {create: {actorName, type: 'COMMENT', content}}}, include: ticketInclude});
    });
  }
  async remove(id: string) {
    await repo.transaction(async tx => {
      const deleted = await tx.ticket.deleteMany({where: {id}});
      if (!deleted.count) throw new AppError(404, 'Ticket not found');
    });
  }
}
export const ticketService = new TicketService();
