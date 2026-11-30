import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { seedUsers, seedTickets } from './seed-data.js';
const db = new PrismaClient();
const now = new Date();
const day = 86400000;
try {
    await db.$transaction(async (tx) => {
        for (const user of seedUsers)
            await tx.user.upsert({ where: { id: user.id }, create: user, update: user });
        for (const [i, row] of seedTickets.entries()) {
            const [title, description, category, priority, status] = row;
            const id = `SUP-${1001 + i}`;
            if (await tx.ticket.findUnique({ where: { id } }))
                continue;
            const historical = ['Resolved', 'Closed'].includes(status);
            const resolutionAt = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (i % 6), 1));
            const createdAt = historical ? new Date(+resolutionAt - 4 * day) : new Date(+now - (i + 1) * day);
            const assignedUserId = i % 7 === 0 ? null : seedUsers[i % 5]!.id;
            await tx.ticket.create({ data: { id, title, description, category, priority, status, assignedUserId,
                    createdAt, updatedAt: historical ? resolutionAt : new Date(+now - i * 3600000),
                    dueDate: new Date(new Date(+now + (i % 4 === 0 ? -2 : i % 5 + 1) * day).toISOString().slice(0, 10) + 'T00:00:00Z'),
                    activities: { create: [
                            { actorName: 'Alex Morgan', type: 'CREATED', content: 'Created this ticket', metadata: { status: 'Open' }, createdAt },
                            ...(assignedUserId ? [{ actorName: 'Priya Sharma', type: 'ASSIGNMENT_CHANGE' as const, content: 'Assigned ticket to a team member', metadata: { previous: null, next: assignedUserId }, createdAt: new Date(+createdAt + 60000) }] : []),
                            { actorName: seedUsers[i % 5]!.name, type: 'COMMENT', content: historical ? 'Verified the solution with the customer and confirmed recovery.' : 'Investigating this issue. I will share an update after reproducing the reported behavior.', createdAt: new Date(+createdAt + 120000) },
                            ...(historical ? [{ actorName: 'Priya Sharma', type: 'STATUS_CHANGE' as const, content: 'Changed status from In Progress to Resolved', metadata: { previous: 'In Progress', next: 'Resolved' }, createdAt: resolutionAt }] : []),
                            ...(status === 'Closed' ? [{ actorName: 'Alex Morgan', type: 'STATUS_CHANGE' as const, content: 'Changed status from Resolved to Closed', metadata: { previous: 'Resolved', next: 'Closed' }, createdAt: new Date(+resolutionAt + 60000) }] : []),
                        ] } },
            });
        }
        await tx.$queryRaw `SELECT setval('ticket_number_seq', GREATEST(1018, (SELECT COALESCE(MAX(substring(id from 5)::int), 1018) FROM tickets)))`;
    });
    console.log('Seed complete: 5 users, 18 tickets; existing tickets preserved.');
}
finally {
    await db.$disconnect();
}
