import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
@Component({ selector: 'app-state-banner', changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './state-banner.component.html' })
export class StateBannerComponent {
    readonly loading = input(false);
    readonly error = input<string | null>(null);
    readonly retry = output<void>();
}
