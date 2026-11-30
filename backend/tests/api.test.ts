import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
process.env['DATABASE_URL'] ||= 'postgresql://supportdesk:supportdesk_local@localhost:5432/supportdesk?schema=public';
process.env['NODE_ENV'] = 'test';
const { app } = await import('../src/app.js');
const { db } = await import('../src/config/db.js');
test('HTTP validation returns 422 and mock endpoint is executable without a database', async () => {
    const invalid = await request(app).post('/api/tickets').send({ title: '' });
    assert.equal(invalid.status, 422);
    assert.ok(invalid.body.issues.length);
    const ai = await request(app).post('/api/ai/analyze').send({ title: 'Payment failure', description: 'Checkout fails for all customers.' });
    assert.equal(ai.status, 200);
    assert.equal(ai.body.mock, true);
    assert.equal(ai.body.suggestedPriority, 'Critical');
    assert.equal((await request(app).get('/api/missing')).status, 404);
});
test('database CRUD, audit history, concurrency and cascade', { skip: process.env['RUN_DB_TESTS'] !== '1' }, async () => {
    const created: string[] = [];
    try {
        const user = await db.user.findFirst();
        assert.ok(user, 'Seed users before integration tests');
        const payload = { title: 'Integration test issue', description: 'A test issue with sufficient context.', category: 'Technical Issue', priority: 'High' };
        const results = await Promise.all(Array.from({ length: 3 }, () => request(app).post('/api/tickets').send(payload)));
        for (const result of results) if (result.status === 201) created.push(result.body.id);
        for (const result of results) {
            assert.equal(result.status, 201);

        }
        assert.equal(new Set(created).size, 3);
        const id = created[0]!;
        let result = await request(app).patch(`/api/tickets/${id}/status`).send({ status: 'Resolved' });
        assert.equal(result.status, 200);
        assert.ok(result.body.activities.some((a: {
            type: string;
            metadata: {
                next: string;
            };
        }) => a.type === 'STATUS_CHANGE' && a.metadata.next === 'Resolved'));
        result = await request(app).patch(`/api/tickets/${id}/assignment`).send({ assignedUserId: user.id });
        assert.equal(result.status, 200);
        assert.equal(result.body.assignedUserId, user.id);
        result = await request(app).post(`/api/tickets/${id}/comments`).send({ content: 'Verified the fix.' });
        assert.equal(result.status, 201);
        assert.ok(result.body.activities.some((a: {
            type: string;
        }) => a.type === 'COMMENT'));
        result = await request(app).put(`/api/tickets/${id}`).send({ title: 'Updated integration issue' });
        assert.equal(result.status, 200);
        assert.ok(result.body.activities.some((a: {
            type: string;
        }) => a.type === 'UPDATED'));
        assert.equal((await request(app).delete(`/api/tickets/${id}`)).status, 204);
        assert.equal(await db.ticketActivity.count({ where: { ticketId: id } }), 0);
        assert.equal((await request(app).get(`/api/tickets/${id}`)).status, 404);
    }
    finally {
        await db.ticket.deleteMany({ where: { id: { in: created } } });
        await db.$disconnect();
    }
});
