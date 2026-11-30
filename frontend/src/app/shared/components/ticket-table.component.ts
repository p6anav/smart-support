import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TeamMember, Ticket } from '../../core/models/ticket';
import { PriorityBadgeComponent, StatusBadgeComponent } from './badges.component';
import { IconComponent } from './icon.component';
import { isOverdue } from '../../core/utils/ticket.utils';
@Component({ selector: 'app-ticket-table', imports: [DatePipe, RouterLink, PriorityBadgeComponent, StatusBadgeComponent, IconComponent], templateUrl: './ticket-table.component.html', styleUrl: './ticket-table.component.css', changeDetection: ChangeDetectionStrategy.OnPush })
export class TicketTableComponent {
    readonly tickets = input.required<Ticket[]>();
    readonly members = input<TeamMember[]>([]);
    readonly compact = input(false);
    readonly busy = input(false);
    readonly remove = output<Ticket>();
    readonly isOverdue = isOverdue;
    member(id: string | null) { return this.members().find(m => m.id === id); }
}
