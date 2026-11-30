import { ChangeDetectionStrategy, Component, input } from '@angular/core';
@Component({selector: 'app-icon', changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="paths[name()] || paths['ticket']"/></svg>`,
  styles: [':host{display:inline-flex;width:20px;height:20px;flex-shrink:0}svg{width:100%;height:100%}']})
export class IconComponent {
  readonly name = input('ticket');
  readonly paths: Record<string, string> = {
    dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    ticket: 'M4 5h16v5a2 2 0 0 0 0 4v5H4v-5a2 2 0 0 0 0-4V5z M15 5v3m0 3v2m0 3v3',
    plus: 'M12 5v14M5 12h14', search: 'M21 21l-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    arrow: 'M5 12h14m-6-6 6 6-6 6', back: 'M19 12H5m6-6-6 6 6 6',
    chevron: 'm9 5 7 7-7 7', clock: 'M12 8v5l3 2 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    check: 'm5 12 4 4L19 6', close: 'm6 6 12 12M6 18 18 6',
    spark: 'm12 3 2.6 6.4L21 12l-6.4 2.6L12 21l-2.6-6.4L3 12l6.4-2.6L12 3z M20 2v4m-2-2h4',
    headset: 'M4 14v-3a8 8 0 0 1 16 0v7c0 3-3 3-6 3 M4 12h4v7H4z M16 12h4v7h-4z',
    help: 'M9 9a3 3 0 1 1 5 2c-2 1-2 2-2 3 M12 17h.01 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    filter: 'M4 6h16M7 12h10M10 18h4 M8 4v4M16 10v4M12 16v4',
    edit: 'm14 5 5 5M4 20l5-1L20 8l-5-5L4 14v6z',
    trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    alert: 'm12 3 10 18H2L12 3z M12 9v5m0 3h.01',
    circle: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    menu: 'M4 6h16M4 12h16M4 18h16', chart: 'M4 3v18h17M8 16l4-5 4 2 5-7',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  };
}
