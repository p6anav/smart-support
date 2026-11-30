import { ChangeDetectionStrategy, Component, input } from '@angular/core';
@Component({ selector: 'app-priority-badge', changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './priority-badge.component.html' })
export class PriorityBadgeComponent {
    readonly value = input.required<string>();
}
@Component({ selector: 'app-status-badge', changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './badges.component.html' })
export class StatusBadgeComponent {
    readonly value = input.required<string>();
}
