import { API_URL } from '../../core/services/api';
import {TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {provideRouter} from '@angular/router';
import {beforeEach, afterEach, describe, it, expect} from 'vitest';
import {TicketDetailPageComponent} from './ticket-detail.page';
import {TicketStore} from '../../core/state/ticket.store';
import {Ticket} from '../../core/models/ticket';

describe('Ticket detail rejected mutations', () => {
  let http: HttpTestingController;
  let store: TicketStore;
  const ticket: Ticket = {id: 'SUP-1001', title: 'Example issue', description: 'Example issue description.', category: 'Technical Issue', priority: 'High', status: 'Open', assignedUserId: null, dueDate: null, createdAt: '2026-11-30T00:00:00Z', updatedAt: '2026-11-30T00:00:00Z', activities: []};

  beforeEach(async () => {
    TestBed.configureTestingModule({providers: [{provide: API_URL, useValue: '/api'}, provideRouter([]), provideHttpClient(), provideHttpClientTesting()]});
    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(TicketStore);
    const loaded = store.loadTickets();
    http.expectOne('/api/tickets').flush([ticket]);
    await loaded;
  });
  afterEach(() => http.verify());

  it('restores the persisted status after an HTTP failure', async () => {
    const fixture = TestBed.createComponent(TicketDetailPageComponent);
    store.selectTicket(ticket.id);
    const control = document.createElement('select');
    control.innerHTML = '<option>Open</option><option>In Progress</option>';
    control.value = 'In Progress';
    const pending = fixture.componentInstance.status({target: control} as unknown as Event);
    http.expectOne('/api/tickets/SUP-1001/status').flush({message: 'Unavailable'}, {status: 503, statusText: 'Unavailable'});
    await pending;
    expect(control.value).toBe('Open');
    expect(store.selectedTicket()?.status).toBe('Open');
    fixture.destroy();
  });

  it('restores unassigned after a rejected assignment', async () => {
    const fixture = TestBed.createComponent(TicketDetailPageComponent);
    store.selectTicket(ticket.id);
    const control = document.createElement('select');
    control.innerHTML = '<option value="">Unassigned</option><option value="user-1">Alex</option>';
    control.value = 'user-1';
    const pending = fixture.componentInstance.assign({target: control} as unknown as Event);
    http.expectOne('/api/tickets/SUP-1001/assignment').flush({message: 'Unavailable'}, {status: 503, statusText: 'Unavailable'});
    await pending;
    expect(control.value).toBe('');
    expect(store.selectedTicket()?.assignedUserId).toBeNull();
    fixture.destroy();
  });
});
