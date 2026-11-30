import { Ticket, TicketFilterState, STATUSES, PRIORITIES } from '../models/ticket';
export const DEFAULT_FILTERS: TicketFilterState = { search: '', category: '', status: '', priority: '', assignedUserId: '', dateFrom: '', dateTo: '', sort: 'createdAt', direction: 'desc' };
export const dateOnly = (value: string) => value.slice(0, 10);
export const isOverdue = (ticket: Ticket, today = new Date().toISOString().slice(0, 10)) => !!ticket.dueDate && dateOnly(ticket.dueDate) < today && !['Resolved', 'Closed'].includes(ticket.status);
export function filterTickets(tickets: readonly Ticket[], f: TicketFilterState): Ticket[] {
    return tickets.filter(t => (!f.search || `${t.id} ${t.title}`.toLowerCase().includes(f.search.trim().toLowerCase()))
        && (!f.category || t.category === f.category) && (!f.status || t.status === f.status)
        && (!f.priority || (f.priority === 'high-priority' ? ['High', 'Critical'].includes(t.priority) : t.priority === f.priority))
        && (!f.assignedUserId || t.assignedUserId === (f.assignedUserId === 'unassigned' ? null : f.assignedUserId))
        && (!f.dateFrom || dateOnly(t.createdAt) >= f.dateFrom) && (!f.dateTo || dateOnly(t.createdAt) <= f.dateTo))
        .sort((a, b) => {
        const diff = f.sort === 'priority' ? PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority)
            : f.sort === 'status' ? STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status)
                : a[f.sort].localeCompare(b[f.sort]);
        return diff * (f.direction === 'asc' ? 1 : -1) || a.id.localeCompare(b.id);
    });
}
export function dashboardStats(tickets: readonly Ticket[], now = new Date()) {
    const months = Array.from({ length: 6 }, (_, i) => {
        const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
        const key = date.toISOString().slice(0, 7);
        return { month: date.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' }), key,
            created: tickets.filter(t => t.createdAt.startsWith(key)).length,
            resolved: tickets.filter(t => t.activities.some(a => a.type === 'STATUS_CHANGE' && a.metadata['next'] === 'Resolved' && a.createdAt.startsWith(key))).length };
    });
    return { total: tickets.length,
        statuses: STATUSES.map(label => ({ label, count: tickets.filter(t => t.status === label).length })),
        priorities: PRIORITIES.map(label => ({ label, count: tickets.filter(t => t.priority === label).length })),
        highPriority: tickets.filter(t => ['High', 'Critical'].includes(t.priority)),
        overdue: tickets.filter(t => isOverdue(t, now.toISOString().slice(0, 10))),
        recent: [...tickets].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5), months };
}
export function safeFilters(raw: unknown): TicketFilterState {
    if (!raw || typeof raw !== 'object')
        return { ...DEFAULT_FILTERS };
    const value = raw as Record<string, unknown>;
    const next = { ...DEFAULT_FILTERS };
    for (const key of Object.keys(next) as (keyof TicketFilterState)[]) {
        if (typeof value[key] === 'string')
            Object.assign(next, { [key]: value[key] });
    }
    if (!['createdAt', 'updatedAt', 'priority', 'status'].includes(next.sort))
        next.sort = 'createdAt';
    if (!['asc', 'desc'].includes(next.direction))
        next.direction = 'desc';
    return next;
}
