import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
@Component({ selector: 'app-trend-chart', changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './trend-chart.component.html',
    styleUrl: './trend-chart.component.css' })
export class TrendChartComponent {
    readonly months = input.required<{
        month: string;
        key: string;
        created: number;
        resolved: number;
    }[]>();
    readonly maximum = computed(() => Math.max(1, ...this.months().flatMap(m => [m.created, m.resolved])) * 1.15);
}
