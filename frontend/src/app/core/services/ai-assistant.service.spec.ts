import { API_URL } from './api';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { beforeEach, afterEach, describe, it, expect } from 'vitest';
import { AiAssistantService } from './ai-assistant.service';
import { AiAnalysisResult } from '../models/ticket';
const result: AiAnalysisResult = { mock: true, summary: 'Payment failure.', suggestedCategory: 'Technical Issue', suggestedPriority: 'Critical', recommendedSolutions: ['Check logs.'] };
describe('AiAssistantService', () => {
    let ai: AiAssistantService;
    let http: HttpTestingController;
    beforeEach(() => { TestBed.configureTestingModule({ providers: [{provide: API_URL, useValue: '/api'}, provideHttpClient(), provideHttpClientTesting()] }); ai = TestBed.inject(AiAssistantService); http = TestBed.inject(HttpTestingController); });
    afterEach(() => http.verify());
    it('exposes loading and successful mock response', async () => {
        const pending = ai.analyzeDraftTicket('Payment failure', 'All customers are affected.');
        expect(ai.analyzing()).toBe(true);
        http.expectOne('/api/ai/analyze').flush(result);
        await pending;
        expect(ai.analyzing()).toBe(false);
        expect(ai.lastSuggestion()).toEqual(result);
        expect(ai.aiError()).toBeNull();
    });
    it('reports HTTP errors and retries the last input', async () => {
        const pending = ai.analyzeDraftTicket('Payment failure', 'All customers are affected.');
        http.expectOne('/api/ai/analyze').flush({ message: 'Unavailable' }, { status: 503, statusText: 'Unavailable' });
        await pending;
        expect(ai.aiError()).toBe('Unavailable');
        const retry = ai.retry();
        const req = http.expectOne('/api/ai/analyze');
        expect(req.request.body.title).toBe('Payment failure');
        req.flush(result);
        await retry;
        expect(ai.lastSuggestion()).toEqual(result);
        expect(ai.aiError()).toBeNull();
    });
    it('prevents stale responses from replacing newer requests', async () => {
        const old = ai.analyzeDraftTicket('Old issue', 'An older issue description.');
        const oldReq = http.expectOne('/api/ai/analyze');
        const current = ai.analyzeDraftTicket('New issue', 'A newer issue description.');
        const newReq = http.expectOne('/api/ai/analyze');
        newReq.flush({ ...result, summary: 'New result' });
        await current;
        oldReq.flush({ ...result, summary: 'Old result' });
        await old;
        expect(ai.lastSuggestion()?.summary).toBe('New result');
    });
    it('reset invalidates an in-flight request', async () => {
        const pending = ai.analyzeDraftTicket('Old issue', 'An older issue description.');
        const req = http.expectOne('/api/ai/analyze');
        ai.reset();
        req.flush(result);
        await pending;
        expect(ai.lastSuggestion()).toBeNull();
        expect(ai.analyzing()).toBe(false);
    });
});
