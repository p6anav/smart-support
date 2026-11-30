import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TicketStore } from '../core/state/ticket.store';
import { IconComponent } from '../shared/components/icon.component';
@Component({selector: 'app-sidebar', imports: [RouterLink, RouterLinkActive, IconComponent], templateUrl: './sidebar.component.html', styleUrl: './sidebar.component.css', changeDetection: ChangeDetectionStrategy.OnPush})
export class SidebarComponent {readonly store = inject(TicketStore); readonly open = input(false); readonly close = output<void>();}
