import { afterNextRender, ChangeDetectionStrategy, Component, ElementRef, input, output, viewChild } from '@angular/core';
@Component({selector: 'app-confirm-dialog', changeDetection: ChangeDetectionStrategy.OnPush,
 template: `<dialog #dialog (cancel)="cancel.emit()" aria-labelledby="confirm-title" aria-describedby="confirm-desc"><div class="dialog-body"><span class="eyebrow">PERMANENT ACTION</span><h2 id="confirm-title">Delete {{label()}}?</h2><p id="confirm-desc">This ticket and its entire activity history will be permanently deleted.</p><div class="form-actions"><button class="btn" autofocus (click)="cancel.emit()" [disabled]="busy()">Keep ticket</button><button class="btn btn-danger" (click)="confirm.emit()" [disabled]="busy()">{{busy() ? 'Deleting…' : 'Delete ticket'}}</button></div></div></dialog>`,
 styles: ['dialog{border:1px solid var(--border);border-radius:12px;padding:0;max-width:440px;width:calc(100% - 32px);color:var(--ink-primary)}dialog::backdrop{background:rgb(15 23 42 / .45)}.dialog-body{padding:28px}p{color:var(--ink-secondary);line-height:1.7}']})
export class ConfirmDialogComponent {
  readonly label = input.required<string>(); readonly busy = input(false); readonly confirm = output<void>(); readonly cancel = output<void>();
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');
  constructor() { afterNextRender(() => this.dialog()?.nativeElement.showModal()); }
}
