import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { DOCUMENT } from '@angular/common';
import { CreateTicketDto, TeamMember, Ticket, TicketStatus, UpdateTicketDto } from '../models/ticket';
export const API_URL = new InjectionToken<string>('API_URL', {
    providedIn: 'root',
    // Match the SSR transfer-cache URL while retaining same-origin browser routing.
    factory: () => new URL('/api', inject(DOCUMENT).baseURI).href,
});
@Injectable({ providedIn: 'root' })
export class TicketApiService {
    private readonly http = inject(HttpClient);
    private readonly url = inject(API_URL) + '/tickets';
    list() { return this.http.get<Ticket[]>(this.url); }
    get(id: string) { return this.http.get<Ticket>(`${this.url}/${encodeURIComponent(id)}`); }
    create(dto: CreateTicketDto) { return this.http.post<Ticket>(this.url, dto); }
    update(id: string, dto: UpdateTicketDto) { return this.http.put<Ticket>(`${this.url}/${id}`, dto); }
    delete(id: string) { return this.http.delete<void>(`${this.url}/${id}`); }
    status(id: string, status: TicketStatus) { return this.http.patch<Ticket>(`${this.url}/${id}/status`, { status }); }
    assignment(id: string, assignedUserId: string | null) { return this.http.patch<Ticket>(`${this.url}/${id}/assignment`, { assignedUserId }); }
    comment(id: string, content: string) { return this.http.post<Ticket>(`${this.url}/${id}/comments`, { content }); }
}
@Injectable({ providedIn: 'root' })
export class UserApiService {
    private readonly http = inject(HttpClient);
    private readonly url = inject(API_URL);
    list() { return this.http.get<TeamMember[]>(this.url + '/users'); }
}
