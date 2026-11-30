import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTicketSchema, updateTicketSchema, dateOnly, statusSchema, assignmentSchema, commentSchema, querySchema } from '../src/validators/ticket.js';
const valid = { title: 'Payment failure', description: 'Payments fail on checkout.', category: 'Technical Issue', priority: 'High' };
test('ticket creation validates and supplies safe defaults', () => {
    const result = createTicketSchema.parse(valid);
    assert.equal(result.status, 'Open');
    assert.equal(result.assignedUserId, null);
    assert.equal(result.dueDate, null);
});
test('rejects blank and short descriptions, invalid enums, unknown fields', () => {
    for (const changes of [{ title: ' ' }, { description: 'short' }, { description: '          ' }, { priority: 'Urgent' }, { status: 'Done' }, { admin: true }]) {
        assert.equal(createTicketSchema.safeParse({ ...valid, ...changes }).success, false);
    }
});
test('calendar validation rejects impossible dates', () => {
    assert.equal(dateOnly.safeParse('2026-02-30').success, false);
    assert.equal(dateOnly.safeParse('2024-02-29').success, true);
    assert.equal(dateOnly.safeParse('2026-13-01').success, false);
    assert.equal(createTicketSchema.safeParse({ ...valid, dueDate: '2000-01-01' }).success, false);
});
test('patch and comment validation', () => {
    assert.equal(statusSchema.safeParse({ status: 'In Progress' }).success, true);
    assert.equal(statusSchema.safeParse({ status: 'Deleted' }).success, false);
    assert.equal(assignmentSchema.safeParse({ assignedUserId: null }).success, true);
    assert.equal(assignmentSchema.safeParse({ assignedUserId: 'not-a-uuid' }).success, false);
    assert.equal(commentSchema.safeParse({ content: '   ' }).success, false);
    assert.equal(commentSchema.parse({ content: '  Update  ' }).content, 'Update');
});
test('query validation rejects reversed dates and unknown sorting', () => {
    assert.equal(querySchema.safeParse({ dateFrom: '2026-11-30', dateTo: '2026-01-01' }).success, false);
    assert.equal(querySchema.safeParse({ sort: 'password' }).success, false);
});
test('partial edits do not silently reset status, assignment or due date', () => {
    assert.deepEqual(updateTicketSchema.parse({ title: 'Changed title' }), { title: 'Changed title' });
});
