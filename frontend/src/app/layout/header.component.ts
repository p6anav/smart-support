import { ChangeDetectionStrategy, Component, computed, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { TicketStore } from '../core/state/ticket.store';
import { IconComponent } from '../shared/components/icon.component';
@Component({ selector: 'app-header', imports: [IconComponent, RouterLink], changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './header.component.html',
    styleUrl: './header.component.css' })
export class HeaderComponent {
    private readonly router = inject(Router);
    private readonly store = inject(TicketStore);
    readonly menu = output<void>();
    readonly menuExpanded = input(false);
    private readonly menuButton = viewChild<ElementRef<HTMLButtonElement>>('menuButton');
    private readonly _query = signal('');
    readonly query = this._query.asReadonly();
    private readonly currentUrl = toSignal(this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd), map(event => event.urlAfterRedirects)), { initialValue: this.router.url });
    readonly pageLabel = computed(() => this.currentUrl().startsWith('/dashboard') ? 'Overview' : 'Tickets');
    setQuery(value: string) { this._query.set(value); }
    focusMenu() { this.menuButton()?.nativeElement.focus(); }
    search(event: Event) { event.preventDefault(); this.store.updateFilters({ search: this.query() }); void this.router.navigateByUrl('/tickets'); }
}
