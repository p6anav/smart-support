import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { AiAssistantService } from '../../core/services/ai-assistant.service';
import { AiAnalysisResult } from '../../core/models/ticket';
import { IconComponent } from './icon.component';
@Component({ selector: 'app-ai-assistant-panel', imports: [IconComponent], changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './ai-assistant-panel.component.html',
    styleUrl: './ai-assistant-panel.component.css' })
export class AiAssistantPanelComponent {
    readonly ai = inject(AiAssistantService);
    readonly advisor = input(false);
    readonly disabled = input(false);
    readonly analyze = output<void>();
    readonly apply = output<AiAnalysisResult>();
}
