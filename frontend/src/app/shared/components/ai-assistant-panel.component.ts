import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { AiAssistantService } from '../../core/services/ai-assistant.service';
import { AiAnalysisResult } from '../../core/models/ticket';
import { IconComponent } from './icon.component';
@Component({selector: 'app-ai-assistant-panel', imports: [IconComponent], changeDetection: ChangeDetectionStrategy.OnPush,
 template: `<section class="card ai-panel"><div class="ai-heading"><span class="ai-icon"><app-icon name="spark"/></span><div><h2>{{advisor() ? 'Resolution advisor' : 'A little help from AI'}}</h2><p>Deterministic mock AI · No external API</p></div></div><p class="muted">{{advisor() ? 'Get a practical starting point for resolving this issue.' : 'Turn the details into a clear summary and suggested next steps.'}}</p>
 <button class="btn btn-ai" (click)="analyze.emit()" [disabled]="disabled() || ai.analyzing()"><app-icon name="spark"/>{{ai.analyzing() ? 'Analyzing ticket…' : advisor() ? 'Generate resolution advice' : 'Analyze description'}}</button>
 @if (ai.analyzing()) {<p role="status" class="muted"><span class="spinner"></span> Reviewing the ticket details…</p>}
 @if (ai.aiError()) {<div class="error-banner" role="alert">{{ai.aiError()}}<button class="btn btn-small" (click)="ai.retry()">Retry</button></div>}
 @if (ai.lastSuggestion(); as result) {<div class="ai-result" aria-live="polite"><span class="eyebrow">SUGGESTED SUMMARY</span><p>{{result.summary}}</p><div class="suggestion-tags"><span class="badge">{{result.suggestedCategory}}</span><span class="badge">{{result.suggestedPriority}} priority</span></div><h3>Recommended next steps</h3><ol>@for (solution of result.recommendedSolutions; track solution) {<li>{{solution}}</li>}</ol>@if (!advisor()) {<button class="btn btn-primary full-width" (click)="apply.emit(result)">Apply category & priority</button><p class="small muted">Applied only when you choose. Review before saving.</p>}</div>}
 </section>`,
 styles: ['.ai-panel{padding:24px;border-top:3px solid var(--brand-cobalt)}.ai-heading{display:flex;gap:12px;align-items:center}.ai-heading h2{font-size:15px;margin:0 0 4px}.ai-heading p{font-size:11px;color:var(--ink-secondary);margin:0}.ai-icon{color:var(--brand-cobalt);background:#eaf4fa;padding:10px;border-radius:8px;display:flex}.btn-ai{width:100%;justify-content:center;color:var(--brand-cobalt);background:#f0f8fc;border-color:#b8d5e5;margin:6px 0}.ai-result{border-top:1px solid var(--border-soft);margin-top:20px;padding-top:20px}.ai-result p,.ai-result li{font-size:13px;line-height:1.7}.ai-result ol{padding-left:20px}.ai-result li{padding:5px 0}.ai-result h3{font-size:13px;margin-top:22px}.suggestion-tags{display:flex;gap:6px;flex-wrap:wrap}']})
export class AiAssistantPanelComponent {
  readonly ai = inject(AiAssistantService); readonly advisor = input(false); readonly disabled = input(false);
  readonly analyze = output<void>(); readonly apply = output<AiAnalysisResult>();
}
