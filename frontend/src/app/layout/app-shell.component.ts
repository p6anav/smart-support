import { ChangeDetectionStrategy, Component, inject, OnInit, signal, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TicketStore } from '../core/state/ticket.store';
import { SidebarComponent } from './sidebar.component';
import { HeaderComponent } from './header.component';
@Component({ selector: 'app-root', imports: [RouterOutlet, SidebarComponent, HeaderComponent], changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './app-shell.component.html',
    styleUrl: './app-shell.component.css' })
export class AppShellComponent implements OnInit {
    readonly store = inject(TicketStore);
    private readonly _menuOpen = signal(false);
    readonly menuOpen = this._menuOpen.asReadonly();
    private readonly header = viewChild(HeaderComponent);
    toggleMenu() { this._menuOpen.update(open => !open); }
    closeMenu() { this._menuOpen.set(false); this.header()?.focusMenu(); }
    ngOnInit() { void this.store.loadTickets(); void this.store.loadTeamMembers(); }
}
