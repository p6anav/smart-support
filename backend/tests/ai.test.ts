import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyzeTicket } from '../src/services/ai.service.js';
test('widespread payment failure is critical technical issue and explicitly mock', () => {
    const result = analyzeTicket('Payment failure', 'Checkout fails for all customers.');
    assert.equal(result.suggestedPriority, 'Critical');
    assert.equal(result.suggestedCategory, 'Technical Issue');
    assert.equal(result.mock, true);
    assert.equal(result.recommendedSolutions.length, 3);
});
test('minor visual issue is low priority; feature enhancement classified', () => {
    assert.equal(analyzeTicket('Minor visual issue', 'The icon is incorrectly aligned.').suggestedPriority, 'Low');
    assert.equal(analyzeTicket('Feature enhancement', 'Add support for exporting tickets.').suggestedCategory, 'Feature Request');
});
test('deterministic responses and bounded summaries', () => {
    const description = 'Example description '.repeat(100);
    assert.deepEqual(analyzeTicket('Test issue', description), analyzeTicket('Test issue', description));
    assert.ok(analyzeTicket('Test issue', description).summary.length <= 200);
});
