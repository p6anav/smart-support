import { AbstractControl, FormBuilder, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { TicketCategory, TicketPriority, TicketStatus } from '../../core/models/ticket';
export const trimmedMin = (length: number): ValidatorFn => (control: AbstractControl): ValidationErrors | null => String(control.value || '').trim().length >= length ? null : { trimmedMin: { requiredLength: length } };
export const dueDateValidator = (original: () => string = () => '', today = () => new Date().toISOString().slice(0, 10)): ValidatorFn => (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value || '');
    if (!value)
        return null;
    const date = new Date(value + 'T00:00:00Z');
    if (Number.isNaN(+date) || date.toISOString().slice(0, 10) !== value)
        return { invalidDate: true };
    return value >= today() || value === original() ? null : { pastDate: true };
};
export function createTicketForm(fb: FormBuilder, original: () => string = () => '') {
    return fb.nonNullable.group({
        title: ['', [Validators.required, trimmedMin(3), Validators.maxLength(160)]],
        description: ['', [Validators.required, trimmedMin(10), Validators.maxLength(20000)]],
        category: ['Technical Issue' as TicketCategory, Validators.required], priority: ['Medium' as TicketPriority, Validators.required],
        status: ['Open' as TicketStatus, Validators.required], assignedUserId: [''], dueDate: ['', dueDateValidator(original)],
    });
}
