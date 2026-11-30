import { API_URL } from '../services/api';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TicketStore } from './ticket.store';
import { Ticket } from '../models/ticket';
const today = new Date().toISOString().slice(0, 10);
const sample = (overrides: Partial<Ticket> = {}): Ticket => ({ id: 'SUP-1001', title: 'Payment failure', description: 'Payments fail at checkout.', category: 'Technical Issue', priority: 'Critical', status: 'Open', assignedUserId: null, createdAt: today + 'T10:00:00Z', updatedAt: today + 'T10:00:00Z', dueDate: '2000-01-01T00:00:00Z', activities: [], ...overrides });
describe('TicketStore', () => {
    let store: TicketStore;
    let http: HttpTestingController;
    beforeEach(() => { sessionStorage.clear(); TestBed.configureTestingModule({ providers: [{provide: API_URL, useValue: '/api'}, provideHttpClient(), provideHttpClientTesting()] }); store = TestBed.inject(TicketStore); http = TestBed.inject(HttpTestingController); });
    afterEach(() => { http.verify(); sessionStorage.clear(); });
    async function load(data = [sample(), sample({ id: 'SUP-1002', title: 'Account reset', category: 'Account Issue', priority: 'Low', status: 'Resolved' })]) {
        const pending = store.loadTickets();
        http.expectOne('/api/tickets').flush(data);
        await pending;
    }
    it('loads tickets once and exposes readonly signal state', async () => {
        await load();
        expect(store.tickets()).toHaveLength(2);
        expect(store.loading()).toBe(false);
        await store.loadTickets();
        http.expectNone('/api/tickets');
        expect('set' in store.tickets).toBe(false);
    });
    it('combines search, category, priority, status, assignment and date filters', async () => {
        await load();
        store.updateFilters({ search: 'payMENT', category: 'Technical Issue', status: 'Open', priority: 'Critical', assignedUserId: 'unassigned', dateFrom: today, dateTo: today });
        expect(store.filteredTickets().map(t => t.id)).toEqual(['SUP-1001']);
        store.updateFilters({ search: 'SUP-1002' });
        expect(store.filteredTickets()).toHaveLength(0);
        store.resetFilters();
        expect(store.filteredTickets()).toHaveLength(2);
    });
    it('sorts by priority and status in either direction without mutating tickets', async () => {
        await load();
        const original = store.tickets();
        store.updateFilters({ sort: 'priority', direction: 'asc' });
        expect(store.filteredTickets()[0].id).toBe('SUP-1002');
        expect(store.tickets()).toBe(original);
        store.updateFilters({ sort: 'status', direction: 'desc' });
        expect(store.filteredTickets()[0].status).toBe('Resolved');
    });
    it('derives dashboard counts and excludes resolved tickets from overdue', async () => {
        await load();
        expect(store.dashboardStats().total).toBe(2);
        expect(store.dashboardStats().overdue).toHaveLength(1);
        expect(store.dashboardStats().highPriority).toHaveLength(1);
        expect(store.dashboardStats().months).toHaveLength(6);
    });
    it('applies returned status and activities immutably with no redundant GET', async () => {
        await load();
        store.selectTicket('SUP-1001');
        const before = store.tickets();
        const activity = { id: 'a', ticketId: 'SUP-1001', actorName: 'Agent', type: 'STATUS_CHANGE' as const, content: 'Resolved', metadata: { previous: 'Open', next: 'Resolved' }, createdAt: today + 'T11:00:00Z' };
        const pending = store.updateStatus('SUP-1001', 'Resolved');
        const request = http.expectOne('/api/tickets/SUP-1001/status');
        expect(request.request.method).toBe('PATCH');
        request.flush(sample({ status: 'Resolved', activities: [activity] }));
        await pending;
        expect(store.tickets()).not.toBe(before);
        expect(before[0].status).toBe('Open');
        expect(store.selectedTicket()?.activities).toHaveLength(1);
        expect(store.dashboardStats().overdue).toHaveLength(0);
        http.expectNone('/api/tickets');
    });
    it('keeps existing state when API mutations fail', async () => {
        await load();
        const original = store.tickets();
        const pending = store.updateStatus('SUP-1001', 'Closed');
        http.expectOne('/api/tickets/SUP-1001/status').flush({ message: 'Service unavailable' }, { status: 503, statusText: 'Unavailable' });
        expect(await pending).toBeNull();
        expect(store.tickets()).toBe(original);
        expect(store.error()).toBe('Service unavailable');
        expect(store.mutating()).toBe(false);
    });
    it('reports initial load errors and supports retry', async () => {
        const pending = store.loadTickets();
        http.expectOne('/api/tickets').error(new ProgressEvent('error'));
        await pending;
        expect(store.error()).toContain('Cannot reach');
        await load();
        expect(store.error()).toBeNull();
    });
    it('synchronizes create, assignment, comment, update and delete from returned objects', async () => {
        await load([]);
        const ticket = sample();
        const create = store.createTicket({ title: ticket.title, description: ticket.description, category: ticket.category, priority: ticket.priority, status: ticket.status, assignedUserId: null, dueDate: null });
        http.expectOne('/api/tickets').flush(ticket);
        await create;
        expect(store.tickets()).toHaveLength(1);
        const assign = store.assignTicket(ticket.id, null);
        http.expectOne('/api/tickets/SUP-1001/assignment').flush(ticket);
        await assign;
        const comment = store.addComment(ticket.id, 'A comment');
        http.expectOne('/api/tickets/SUP-1001/comments').flush(ticket);
        await comment;
        const update = store.updateTicket(ticket.id, { title: 'Updated title' });
        http.expectOne('/api/tickets/SUP-1001').flush({ ...ticket, title: 'Updated title' });
        await update;
        expect(store.tickets()[0].title).toBe('Updated title');
        const remove = store.deleteTicket(ticket.id);
        http.expectOne('/api/tickets/SUP-1001').flush(null);
        expect(await remove).toBe(true);
        expect(store.tickets()).toHaveLength(0);
    });
    it('persists filters after browser render and restores across store instances', async () => {
        const fixture = TestBed.createComponent(FilterHost);
        fixture.detectChanges();
        await fixture.whenStable();
        store.updateFilters({ search: 'persist me', priority: 'High' });
        expect(JSON.parse(sessionStorage.getItem('supportdesk.filters') || '{}').search).toBe('persist me');
        fixture.destroy();
        TestBed.resetTestingModule();
        TestBed.configureTestingModule({ providers: [{provide: API_URL, useValue: '/api'}, provideHttpClient(), provideHttpClientTesting()] });
        const restored = TestBed.inject(TicketStore);
        const next = TestBed.createComponent(FilterHost);
        next.detectChanges();
        await next.whenStable();
        expect(restored.filters().search).toBe('persist me');
        next.destroy();
    });
});
import { Component } from '@angular/core';
@Component({ template: '' })
class FilterHost {
}
