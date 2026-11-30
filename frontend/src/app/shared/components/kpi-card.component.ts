import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent } from './icon.component';
@Component({ selector: 'app-kpi-card', imports: [IconComponent], changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './kpi-card.component.html',
    styleUrl: './kpi-card.component.css' })
export class KpiCardComponent {
    readonly label = input.required<string>();
    readonly value = input.required<number>();
    readonly note = input('');
    readonly icon = input('ticket');
    readonly tone = input('default');
}
