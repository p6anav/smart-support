import { afterNextRender, computed, inject, Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, Observable } from 'rxjs';
import { CreateTicketDto, TeamMember, Ticket, TicketFilterState, TicketStatus, UpdateTicketDto } from '../models/ticket';
import { TicketApiService, UserApiService } from '../services/api';
import { dashboardStats, DEFAULT_FILTERS, filterTickets, safeFilters } from '../utils/ticket.utils';
export function errorMessage(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
        if (typeof error.error?.message === 'string')
            return error.error.message;
        if (error.status === 0)
            return 'Cannot reach the API. Check that the backend is running.';
        if (error.status === 200)
            return 'The API returned an invalid JSON response. Restart the app to reload the API proxy configuration.';
        return `API request failed (HTTP ${error.status}). Check the backend terminal for details.`;
    }
    return 'Something went wrong. Please try again.';
}
@Injectable({ providedIn: 'root' })
export class TicketStore {
    private readonly api = inject(TicketApiService);
    private readonly users = inject(UserApiService);
    private readonly _tickets = signal<Ticket[]>([]);
    private readonly _teamMembers = signal<TeamMember[]>([]);
    private readonly _selectedTicketId = signal<string | null>(null);
    private readonly _filters = signal<TicketFilterState>({ ...DEFAULT_FILTERS });
    private readonly _loading = signal(false);
    private readonly _mutating = signal(false);
    private readonly _error = signal<string | null>(null);
    private loaded = false;
    private usersLoaded = false;
    private usersLoading = false;
    private browserReady = false;
    readonly tickets = this._tickets.asReadonly();
    readonly teamMembers = this._teamMembers.asReadonly();
    readonly filters = this._filters.asReadonly();
    readonly loading = this._loading.asReadonly();
    readonly mutating = this._mutating.asReadonly();
    readonly error = this._error.asReadonly();
    readonly filteredTickets = computed(() => filterTickets(this._tickets(), this._filters()));
    readonly selectedTicket = computed(() => this._tickets().find(t => t.id === this._selectedTicketId()) ?? null);
    readonly dashboardStats = computed(() => dashboardStats(this._tickets()));
    constructor() {
        afterNextRender(() => {
            this.browserReady = true;
            try {
                this._filters.set(safeFilters(JSON.parse(sessionStorage.getItem('supportdesk.filters') || 'null')));
            }
            catch { /* Storage may be disabled. */ }
        });
    }
    async loadTickets(force = false) {
        if (this._loading() || (this.loaded && !force))
            return;
        this._loading.set(true);
        this._error.set(null);
        try {
            this._tickets.set(await firstValueFrom(this.api.list()));
            this.loaded = true;
        }
        catch (error) {
            this._error.set(errorMessage(error));
        }
        finally {
            this._loading.set(false);
        }
    }
    async loadTeamMembers(force = false) {
        if (this.usersLoading || (this.usersLoaded && !force))
            return;
        this.usersLoading = true;
        try {
            this._teamMembers.set(await firstValueFrom(this.users.list()));
            this.usersLoaded = true;
        }
        catch (error) {
            this._error.set(errorMessage(error));
        }
        finally {
            this.usersLoading = false;
        }
    }
    selectTicket(id: string | null) { this._selectedTicketId.set(id); }
    private async mutate(request: () => Observable<Ticket>) {
        if (this._mutating())
            return null;
        this._mutating.set(true);
        this._error.set(null);
        try {
            const ticket = await firstValueFrom(request());
            this._tickets.update(tickets => tickets.some(t => t.id === ticket.id) ? tickets.map(t => t.id === ticket.id ? ticket : t) : [ticket, ...tickets]);
            return ticket;
        }
        catch (error) {
            this._error.set(errorMessage(error));
            return null;
        }
        finally {
            this._mutating.set(false);
        }
    }
    createTicket(dto: CreateTicketDto) { return this.mutate(() => this.api.create(dto)); }
    updateTicket(id: string, dto: UpdateTicketDto) { return this.mutate(() => this.api.update(id, dto)); }
    updateStatus(id: string, status: TicketStatus) { return this.mutate(() => this.api.status(id, status)); }
    assignTicket(id: string, userId: string | null) { return this.mutate(() => this.api.assignment(id, userId)); }
    addComment(id: string, comment: string) { return this.mutate(() => this.api.comment(id, comment)); }
    async deleteTicket(id: string) {
        if (this._mutating())
            return false;
        this._mutating.set(true);
        this._error.set(null);
        try {
            await firstValueFrom(this.api.delete(id));
            this._tickets.update(tickets => tickets.filter(t => t.id !== id));
            return true;
        }
        catch (error) {
            this._error.set(errorMessage(error));
            return false;
        }
        finally {
            this._mutating.set(false);
        }
    }
    updateFilters(partial: Partial<TicketFilterState>) { this._filters.update(filters => ({ ...filters, ...partial })); this.persist(); }
    resetFilters() { this._filters.set({ ...DEFAULT_FILTERS }); this.persist(); }
    private persist() { if (this.browserReady)
        try {
            sessionStorage.setItem('supportdesk.filters', JSON.stringify(this._filters()));
        }
        catch { /* In-memory filters still work. */ } }
    retry() { void this.loadTickets(true); void this.loadTeamMembers(true); }
}
