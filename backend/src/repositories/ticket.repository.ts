import { Prisma } from '@prisma/client';
import { db } from '../config/db.js';
import { AppError } from '../utils/errors.js';
export const ticketInclude = { activities: { orderBy: { createdAt: 'asc' as const } } };
export const ticketRepository = {
    all: () => db.ticket.findMany({ include: ticketInclude, orderBy: { createdAt: 'desc' } }),
    find: (id: string) => db.ticket.findUnique({ where: { id }, include: ticketInclude }),
    users: () => db.user.findMany({ orderBy: { name: 'asc' } }),
    user: (id: string) => db.user.findUnique({ where: { id } }),
    // Nested writes are already atomic; an interactive wrapper adds pool contention.
    create: (data: Prisma.TicketCreateInput) => db.ticket.create({ data, include: ticketInclude }),
    comment: (id: string, actorName: string, content: string) => db.ticket.update({
        where: { id }, data: { updatedAt: new Date(), activities: { create: { actorName, type: 'COMMENT', content } } }, include: ticketInclude,
    }),
    remove: (id: string) => db.ticket.deleteMany({ where: { id } }),
    update: (id: string, changes: (previous: Prisma.TicketGetPayload<object>) => Prisma.TicketUpdateInput) => db.$transaction(async (tx) => {
        await tx.$queryRaw `SELECT id FROM tickets WHERE id = ${id} FOR UPDATE`;
        const previous = await tx.ticket.findUnique({ where: { id } });
        if (!previous)
            throw new AppError(404, 'Ticket not found');
        return tx.ticket.update({ where: { id }, data: changes(previous), include: ticketInclude });
    }, { maxWait: 10000, timeout: 15000 }),
};
