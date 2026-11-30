import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../src/services/dashboard.service.js';
import type { Ticket, TicketActivity } from '@prisma/client';
const now = new Date('2026-11-30T12:00:00Z');
const ticket = (overrides: Partial<Ticket & {
    activities: TicketActivity[];
}> = {}): Ticket & {
    activities: TicketActivity[];
} => ({
    id: 'SUP-1001', title: 'Example ticket', description: 'Example description', category: 'Technical Issue', priority: 'High', status: 'Open',
    assignedUserId: null, createdAt: now, updatedAt: now, dueDate: new Date('2026-11-29'), activities: [], ...overrides,
});
test('summary calculates actual counts and excludes finished tickets from overdue', () => {
    const result = summarize([ticket(), ticket({ id: 'SUP-1002', status: 'Resolved' }), ticket({ id: 'SUP-1003', priority: 'Low', dueDate: new Date('2026-11-30') })], now);
    assert.equal(result.total, 3);
    assert.equal(result.overdueCount, 1);
    assert.equal(result.highPriorityCount, 2);
    assert.equal(result.statusCounts['Open'], 2);
});
test('monthly resolution counts use actual resolution events and deduplicate within month', () => {
    const activity = { id: 'a', ticketId: 'SUP-1001', actorName: 'Agent', type: 'STATUS_CHANGE' as const, content: '', metadata: { next: 'Resolved' }, createdAt: new Date('2026-08-10') };
    const result = summarize([ticket({ activities: [activity, { ...activity, id: 'b' }] })], now);
    assert.equal(result.monthlyResolutions.find(m => m.month === '2026-08')?.count, 1);
    assert.equal(result.monthlyResolutions.find(m => m.month === '2026-11')?.count, 0);
    assert.equal(result.monthlyResolutions.length, 6);
});
