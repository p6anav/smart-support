import { ChangeDetectionStrategy, Component, computed, effect, inject, OnDestroy, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TicketStore } from '../../core/state/ticket.store';
import { AiAssistantService } from '../../core/services/ai-assistant.service';
import { STATUSES, TicketStatus } from '../../core/models/ticket';
import { isOverdue } from '../../core/utils/ticket.utils';
import { IconComponent } from '../../shared/components/icon.component';
import { PriorityBadgeComponent, StatusBadgeComponent } from '../../shared/components/badges.component';
import { AiAssistantPanelComponent } from '../../shared/components/ai-assistant-panel.component';
import { ActivityTimelineComponent } from '../../shared/components/activity-timeline.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
import { StateBannerComponent } from '../../shared/components/state-banner.component';
@Component({ selector: 'app-ticket-detail', imports: [DatePipe, RouterLink, FormsModule, ReactiveFormsModule, IconComponent, PriorityBadgeComponent, StatusBadgeComponent, AiAssistantPanelComponent, ActivityTimelineComponent, ConfirmDialogComponent, StateBannerComponent], templateUrl: './ticket-detail.page.html', styleUrl: './ticket-detail.page.css', changeDetection: ChangeDetectionStrategy.OnPush })
export class TicketDetailPageComponent implements OnDestroy {
    readonly store = inject(TicketStore);
    readonly ai = inject(AiAssistantService);
    private readonly route = inject(ActivatedRoute);
    private readonly router = inject(Router);
    private readonly params = toSignal(this.route.paramMap, { initialValue: this.route.snapshot.paramMap });
    readonly ticket = this.store.selectedTicket;
    readonly statuses = STATUSES;
    private readonly _deleting = signal(false);
    readonly deleting = this._deleting.asReadonly();
    requestDelete() { this._deleting.set(true); }
    cancelDelete() { this._deleting.set(false); }
    readonly comment = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(10000)] });
    readonly comments = computed(() => this.ticket()?.activities.filter(a => a.type === 'COMMENT') || []);
    readonly timeline = computed(() => [...(this.ticket()?.activities || [])].reverse());
    readonly isOverdue = isOverdue;
    constructor() { this.ai.reset(); effect(() => { this.store.selectTicket(this.params().get('id')); this.ai.reset(); }); }
    async status(event: Event) {
        const ticket = this.ticket();
        const control = event.target as HTMLSelectElement;
        if (ticket) {
            await this.store.updateStatus(ticket.id, control.value as TicketStatus);
            control.value = this.ticket()?.status ?? ticket.status;
        }
    }
    async assign(event: Event) {
        const ticket = this.ticket();
        const control = event.target as HTMLSelectElement;
        if (ticket) {
            await this.store.assignTicket(ticket.id, control.value || null);
            control.value = this.ticket()?.assignedUserId ?? '';
        }
    }
    async sendComment() { const ticket = this.ticket(); const value = this.comment.value.trim(); if (ticket && value && this.comment.valid && await this.store.addComment(ticket.id, value))
        this.comment.reset(); }
    async remove() { const t = this.ticket(); if (t && await this.store.deleteTicket(t.id)) {
        this._deleting.set(false);
        await this.router.navigateByUrl('/tickets');
    } }
    ngOnDestroy() { this.ai.reset(); this.store.selectTicket(null); }
}
