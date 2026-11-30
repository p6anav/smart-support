import type { Ticket, TicketActivity } from '@prisma/client';
export function summarize(tickets: (Ticket & {
    activities: TicketActivity[];
})[], now = new Date()) {
    const statusCounts = Object.fromEntries(['Open', 'In Progress', 'Resolved', 'Closed'].map(s => [s, tickets.filter(t => t.status === s).length]));
    const priorityCounts = Object.fromEntries(['Low', 'Medium', 'High', 'Critical'].map(p => [p, tickets.filter(t => t.priority === p).length]));
    const monthlyResolutions = Array.from({ length: 6 }, (_, i) => {
        const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
        const month = date.toISOString().slice(0, 7);
        const resolved = new Set(tickets.flatMap(t => t.activities
            .filter(a => a.type === 'STATUS_CHANGE' && (a.metadata as {
            next?: string;
        })?.next === 'Resolved' && a.createdAt.toISOString().startsWith(month)).map(() => t.id)));
        return { month, count: resolved.size };
    });
    return { total: tickets.length, statusCounts, priorityCounts,
        highPriorityCount: tickets.filter(t => ['High', 'Critical'].includes(t.priority)).length,
        overdueCount: tickets.filter(t => t.dueDate && t.dueDate.toISOString().slice(0, 10) < now.toISOString().slice(0, 10) && !['Resolved', 'Closed'].includes(t.status)).length,
        recentTickets: [...tickets].sort((a, b) => +b.updatedAt - +a.updatedAt).slice(0, 5), monthlyResolutions };
}
