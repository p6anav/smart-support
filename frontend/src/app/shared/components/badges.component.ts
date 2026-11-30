import { ChangeDetectionStrategy, Component, input } from '@angular/core';
@Component({selector: 'app-priority-badge', changeDetection: ChangeDetectionStrategy.OnPush,
 template: `<span class="badge" [class]="'badge priority-' + value().toLowerCase()"><span aria-hidden="true">{{ value() === 'Critical' ? '⏫' : value() === 'High' ? '↑' : value() === 'Low' ? '↓' : '−' }}</span> {{ value() }}</span>`})
export class PriorityBadgeComponent { readonly value = input.required<string>(); }
@Component({selector: 'app-status-badge', changeDetection: ChangeDetectionStrategy.OnPush,
 template: `<span [class]="'badge status-' + value().toLowerCase().replace(' ', '-')"><span class="status-dot" aria-hidden="true"></span>{{ value() }}</span>`})
export class StatusBadgeComponent { readonly value = input.required<string>(); }
