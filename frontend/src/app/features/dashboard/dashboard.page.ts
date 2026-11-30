import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TicketStore } from '../../core/state/ticket.store';
import { IconComponent } from '../../shared/components/icon.component';
import { KpiCardComponent } from '../../shared/components/kpi-card.component';
import { TrendChartComponent } from '../../shared/components/trend-chart.component';
import { TicketTableComponent } from '../../shared/components/ticket-table.component';
import { StateBannerComponent } from '../../shared/components/state-banner.component';
@Component({ selector: 'app-dashboard-page', imports: [RouterLink, IconComponent, KpiCardComponent, TrendChartComponent, TicketTableComponent, StateBannerComponent], templateUrl: './dashboard.page.html', styleUrl: './dashboard.page.css', changeDetection: ChangeDetectionStrategy.OnPush })
export class DashboardPageComponent {
    readonly store = inject(TicketStore);
    readonly stats = this.store.dashboardStats;
    viewFiltered(filter: 'priority' | 'overdue') {
        this.store.resetFilters();
        if (filter === 'priority')
            this.store.updateFilters({ priority: 'high-priority', sort: 'priority', direction: 'desc' });
        else
            this.store.updateFilters({ sort: 'createdAt', direction: 'asc' });
    }
}
