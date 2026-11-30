import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TicketStore } from '../../core/state/ticket.store';
import { CATEGORIES, PRIORITIES, STATUSES, Ticket, TicketFilterState } from '../../core/models/ticket';
import { TicketTableComponent } from '../../shared/components/ticket-table.component';
import { IconComponent } from '../../shared/components/icon.component';
import { StateBannerComponent } from '../../shared/components/state-banner.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog.component';
@Component({selector: 'app-ticket-list', imports: [RouterLink, TicketTableComponent, IconComponent, StateBannerComponent, ConfirmDialogComponent], templateUrl: './ticket-list.page.html', styleUrl: './ticket-list.page.css', changeDetection: ChangeDetectionStrategy.OnPush})
export class TicketListPageComponent {
  readonly store = inject(TicketStore); readonly categories = CATEGORIES; readonly priorities = PRIORITIES; readonly statuses = STATUSES;
  readonly deleting = signal<Ticket | null>(null);
  readonly activeFilters = computed(() => Object.entries(this.store.filters()).filter(([k, v]) => !['sort', 'direction'].includes(k) && !!v).length);
  filter(key: keyof TicketFilterState, event: Event) { this.store.updateFilters({[key]: (event.target as HTMLInputElement).value}); }
  async confirmDelete() { const t = this.deleting(); if (t && await this.store.deleteTicket(t.id)) this.deleting.set(null); }
}
