import {describe, it, expect} from 'vitest';
import {Ticket} from '../models/ticket';
import {DEFAULT_FILTERS, filterTickets} from './ticket.utils';

describe('High-priority queue', () => {
  it('includes High and Critical and excludes Medium and Low', () => {
    const tickets = ['Low', 'Medium', 'High', 'Critical'].map((priority, i) => ({
      id: `SUP-${i}`, title: 'Example issue', description: 'Example description.', category: 'Technical Issue', priority,
      status: 'Open', assignedUserId: null, createdAt: '2026-11-30T00:00:00Z', updatedAt: '2026-11-30T00:00:00Z', dueDate: null, activities: [],
    } as Ticket));
    expect(filterTickets(tickets, {...DEFAULT_FILTERS, priority: 'high-priority', sort: 'priority', direction: 'desc'}).map(t => t.priority)).toEqual(['Critical', 'High']);
    expect(tickets).toHaveLength(4);
  });
});
