import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
@Component({selector: 'app-state-banner', changeDetection: ChangeDetectionStrategy.OnPush,
 template: `@if (loading()) {<div class="loading-block" role="status" aria-live="polite"><span class="spinner"></span> Loading your workspace…<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>} @if (error()) {<div class="error-banner" role="alert"><span>{{error()}}</span><button class="btn btn-small" (click)="retry.emit()">Try again</button></div>}`})
export class StateBannerComponent { readonly loading = input(false); readonly error = input<string | null>(null); readonly retry = output<void>(); }
