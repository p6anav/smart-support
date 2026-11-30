import { Routes } from '@angular/router';
export const routes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    { path: 'dashboard', title: 'Dashboard · SupportDesk AI', loadComponent: () => import('./features/dashboard/dashboard.page').then(m => m.DashboardPageComponent) },
    { path: 'tickets', title: 'Tickets · SupportDesk AI', loadComponent: () => import('./features/tickets/ticket-list.page').then(m => m.TicketListPageComponent) },
    { path: 'tickets/new', title: 'Create ticket · SupportDesk AI', loadComponent: () => import('./features/tickets/ticket-form.page').then(m => m.TicketFormPageComponent) },
    { path: 'tickets/:id/edit', title: 'Edit ticket · SupportDesk AI', loadComponent: () => import('./features/tickets/ticket-form.page').then(m => m.TicketFormPageComponent) },
    { path: 'tickets/:id', title: 'Ticket details · SupportDesk AI', loadComponent: () => import('./features/tickets/ticket-detail.page').then(m => m.TicketDetailPageComponent) },
    { path: '**', redirectTo: 'dashboard' },
];
