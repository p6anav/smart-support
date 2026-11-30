import { afterRenderEffect, ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TicketStore } from '../core/state/ticket.store';
import { IconComponent } from '../shared/components/icon.component';
@Component({ selector: 'app-sidebar', imports: [RouterLink, RouterLinkActive, IconComponent], templateUrl: './sidebar.component.html', styleUrl: './sidebar.component.css', changeDetection: ChangeDetectionStrategy.OnPush })
export class SidebarComponent {
    readonly store = inject(TicketStore);
    readonly open = input(false);
    readonly close = output<void>();
    private readonly element: ElementRef<HTMLElement> = inject(ElementRef);
    constructor() { afterRenderEffect(() => { if (this.open())
        this.element.nativeElement.querySelector<HTMLButtonElement>('.sidebar-close')?.focus(); }); }
    @HostListener('keydown', ['$event'])
    handleKey(event: KeyboardEvent) {
        if (!this.open())
            return;
        if (event.key === 'Escape') {
            event.preventDefault();
            this.close.emit();
        }
        if (event.key !== 'Tab')
            return;
        const controls = Array.from(this.element.nativeElement.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')).filter(el => el.getClientRects().length && el.closest('aside'));
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
        }
        else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
        }
    }
}
