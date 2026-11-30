import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TicketStore } from '../core/state/ticket.store';
import { SidebarComponent } from './sidebar.component';
import { HeaderComponent } from './header.component';
@Component({selector: 'app-root', imports: [RouterOutlet, SidebarComponent, HeaderComponent], changeDetection: ChangeDetectionStrategy.OnPush,
 template: `<a href="#main-content" class="skip-link">Skip to main content</a><app-sidebar [open]="menuOpen()" (close)="menuOpen.set(false)"/><div class="app-main"><app-header (menu)="menuOpen.update(toggle)"/><main id="main-content" tabindex="-1"><router-outlet/></main><footer class="app-footer"><span>SupportDesk AI <span class="footer-divider">/</span> A clearer path to resolution.</span><span>Built for people. Assisted by AI.</span></footer></div>`,
 styles: ['.app-main{margin-left:232px;min-height:100dvh;display:flex;flex-direction:column}main{padding:32px 36px 40px;max-width:1600px;width:100%;margin:0 auto;flex:1;outline:none}.app-footer{border-top:1px solid var(--border-soft);display:flex;justify-content:space-between;gap:16px;padding:20px 36px;font-size:10px;color:var(--ink-secondary)}.footer-divider{margin:0 10px;color:#cbd5e1}@media(max-width:1100px){main{padding:28px 24px}}@media(max-width:800px){.app-main{margin-left:0}main{padding:24px 18px}.app-footer{padding:18px}.app-footer>span:last-child{display:none}}']})
export class AppShellComponent implements OnInit {
  readonly store = inject(TicketStore); readonly menuOpen = signal(false); readonly toggle = (v: boolean) => !v;
  ngOnInit() { void this.store.loadTickets(); void this.store.loadTeamMembers(); }
}
