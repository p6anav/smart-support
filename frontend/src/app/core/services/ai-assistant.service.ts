import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AiAnalysisResult, Ticket } from '../models/ticket';
import { API_URL } from './api';
import { errorMessage } from '../state/ticket.store';
@Injectable({ providedIn: 'root' })
export class AiAssistantService {
    private readonly http = inject(HttpClient);
    private readonly url = inject(API_URL);
    private readonly _analyzing = signal(false);
    private readonly _aiError = signal<string | null>(null);
    private readonly _lastSuggestion = signal<AiAnalysisResult | null>(null);
    private version = 0;
    private lastDraft: {
        title: string;
        description: string;
    } | null = null;
    readonly analyzing = this._analyzing.asReadonly();
    readonly aiError = this._aiError.asReadonly();
    readonly lastSuggestion = this._lastSuggestion.asReadonly();
    async analyzeDraftTicket(title: string, description: string) {
        const version = ++this.version;
        this.lastDraft = { title, description };
        this._analyzing.set(true);
        this._aiError.set(null);
        this._lastSuggestion.set(null);
        try {
            const result = await firstValueFrom(this.http.post<AiAnalysisResult>(this.url + '/ai/analyze', { title, description }));
            if (version === this.version)
                this._lastSuggestion.set(result);
        }
        catch (error) {
            if (version === this.version)
                this._aiError.set(errorMessage(error));
        }
        finally {
            if (version === this.version)
                this._analyzing.set(false);
        }
    }
    generateResolutionAdvice(ticket: Ticket) { return this.analyzeDraftTicket(ticket.title, ticket.description); }
    retry() { if (this.lastDraft)
        return this.analyzeDraftTicket(this.lastDraft.title, this.lastDraft.description); return Promise.resolve(); }
    reset() { ++this.version; this._analyzing.set(false); this._aiError.set(null); this._lastSuggestion.set(null); this.lastDraft = null; }
}
