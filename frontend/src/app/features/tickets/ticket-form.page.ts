import { ChangeDetectionStrategy, Component, effect, inject, OnDestroy, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TicketStore } from '../../core/state/ticket.store';
import { AiAssistantService } from '../../core/services/ai-assistant.service';
import { AiAnalysisResult, CATEGORIES, PRIORITIES, STATUSES } from '../../core/models/ticket';
import { IconComponent } from '../../shared/components/icon.component';
import { StateBannerComponent } from '../../shared/components/state-banner.component';
import { AiAssistantPanelComponent } from '../../shared/components/ai-assistant-panel.component';
import { createTicketForm } from './ticket-form.validation';
@Component({ selector: 'app-ticket-form', imports: [ReactiveFormsModule, RouterLink, IconComponent, StateBannerComponent, AiAssistantPanelComponent], templateUrl: './ticket-form.page.html', styleUrl: './ticket-form.page.css', changeDetection: ChangeDetectionStrategy.OnPush })
export class TicketFormPageComponent implements OnDestroy {
    readonly store = inject(TicketStore);
    readonly ai = inject(AiAssistantService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
    readonly categories = CATEGORIES;
    readonly priorities = PRIORITIES;
    readonly statuses = STATUSES;
    private readonly _applied = signal(false);
    private readonly _initialized = signal<string | null>(null);
    readonly applied = this._applied.asReadonly();
    readonly initialized = this._initialized.asReadonly();
    private originalDue = '';
    readonly form = createTicketForm(inject(FormBuilder), () => this.originalDue);
    readonly today = new Date().toISOString().slice(0, 10);
    private draft = '';
    private readonly subscription = this.form.valueChanges.subscribe(value => {
        const draft = `${value.title}|${value.description}`;
        if (draft !== this.draft) {
            this.draft = draft;
            this.ai.reset();
            this._applied.set(false);
        }
    });
    constructor() {
        this.ai.reset();
        effect(() => {
            const id = this.params().get('id');
            const ticket = this.store.tickets().find(t => t.id === id);
            if (ticket && this.initialized() !== id) {
                this.originalDue = ticket.dueDate?.slice(0, 10) || '';
                this.form.patchValue({ ...ticket, assignedUserId: ticket.assignedUserId || '', dueDate: this.originalDue });
                this._initialized.set(id);
            }
        });
    }
    get editId() { return this.params().get('id'); }
    invalid(key: 'title' | 'description' | 'dueDate') { const c = this.form.controls[key]; return c.invalid && (c.touched || c.dirty); }
    analyze() { const { title, description } = this.form.getRawValue(); void this.ai.analyzeDraftTicket(title, description); }
    apply(result: AiAnalysisResult) { this.form.patchValue({ category: result.suggestedCategory, priority: result.suggestedPriority }); this._applied.set(true); this.form.markAsDirty(); }
    async save() {
        this.form.markAllAsTouched();
        if (this.form.invalid || this.store.mutating())
            return;
        const raw = this.form.getRawValue();
        const dto = { ...raw, title: raw.title.trim(), description: raw.description.trim(), assignedUserId: raw.assignedUserId || null, dueDate: raw.dueDate || null };
        const ticket = this.editId ? await this.store.updateTicket(this.editId, dto) : await this.store.createTicket(dto);
        if (ticket) {
            this.form.markAsPristine();
            await this.router.navigate(['/tickets', ticket.id]);
        }
    }
    ngOnDestroy() { this.subscription.unsubscribe(); this.ai.reset(); }
}
