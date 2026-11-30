import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, input, output, viewChild } from '@angular/core';
@Component({ selector: 'app-confirm-dialog', changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './confirm-dialog.component.html',
    styleUrl: './confirm-dialog.component.css' })
export class ConfirmDialogComponent {
    readonly label = input.required<string>();
    readonly busy = input(false);
    readonly confirm = output<void>();
    readonly cancel = output<void>();
    private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
    constructor() { afterNextRender(() => this.dialog()?.nativeElement.showModal()); }
}
