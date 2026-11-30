import { API_URL } from '../../core/services/api';
import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { describe, it, expect } from 'vitest';
import { createTicketForm, dueDateValidator } from './ticket-form.validation';
import { TicketFormPageComponent } from './ticket-form.page';
import { TicketStore } from '../../core/state/ticket.store';
describe('Ticket form validation', () => {
    it('requires title and description and rejects whitespace', () => {
        const form = createTicketForm(new FormBuilder());
        expect(form.invalid).toBe(true);
        form.patchValue({ title: '   ', description: '          ' });
        expect(form.invalid).toBe(true);
    });
    it('enforces description minimum and rejects past dates', () => {
        const form = createTicketForm(new FormBuilder());
        form.patchValue({ title: 'Valid title', description: 'short' });
        expect(form.controls.description.invalid).toBe(true);
        form.patchValue({ description: 'A valid detailed description.', dueDate: '2000-01-01' });
        expect(form.controls.dueDate.hasError('pastDate')).toBe(true);
        form.patchValue({ dueDate: '2099-01-01' });
        expect(form.valid).toBe(true);
    });
    it('permits keeping the original overdue date, but rejects moving it to another past date', () => {
        const form = createTicketForm(new FormBuilder(), () => '2000-01-01');
        form.controls.dueDate.setValue('2000-01-01');
        expect(form.controls.dueDate.valid).toBe(true);
        form.controls.dueDate.setValue('2000-01-02');
        expect(form.controls.dueDate.invalid).toBe(true);
    });
    it('applies confirmed AI suggestions without replacing ticket text', () => {
        TestBed.configureTestingModule({ providers: [{provide: API_URL, useValue: '/api'}, provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
        const fixture = TestBed.createComponent(TicketFormPageComponent);
        const page = fixture.componentInstance;
        page.form.patchValue({ title: 'Original title', description: 'Original issue description.' });
        page.apply({ mock: true, summary: 'Summary', suggestedCategory: 'Account Issue', suggestedPriority: 'High', recommendedSolutions: [] });
        expect(page.form.getRawValue().category).toBe('Account Issue');
        expect(page.form.getRawValue().priority).toBe('High');
        expect(page.form.getRawValue().title).toBe('Original title');
        fixture.destroy();
    });
    it('submits a valid form to the store and blocks invalid submission', async () => {
        TestBed.configureTestingModule({ providers: [{provide: API_URL, useValue: '/api'}, provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
        const fixture = TestBed.createComponent(TicketFormPageComponent);
        const page = fixture.componentInstance;
        const store = TestBed.inject(TicketStore);
        let calls = 0;
        let submitted: unknown;
        store.createTicket = async (dto) => { calls++; submitted = dto; return null; };
        await page.save();
        expect(calls).toBe(0);
        page.form.patchValue({ title: 'Valid title', description: 'A valid issue description.' });
        await page.save();
        expect(calls).toBe(1);
        expect(submitted).toMatchObject({ title: 'Valid title', assignedUserId: null, dueDate: null });
        fixture.destroy();
    });
});
