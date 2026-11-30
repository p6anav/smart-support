export function analyzeTicket(title: string, description: string) {
    const text = `${title} ${description}`.toLowerCase();
    const suggestedCategory = /feature|enhance|would like|request|add support/.test(text) ? 'Feature Request'
        : /login|password|account|sign.in|permission/.test(text) ? 'Account Issue'
            : /bug|visual|layout|incorrect|broken|render/.test(text) ? 'Bug Report'
                : /error|timeout|server|payment|crash|outage|api|fail/.test(text) ? 'Technical Issue' : 'General Support';
    const suggestedPriority = /outage|data loss|security breach|all customers|all users|production down/.test(text) ? 'Critical'
        : /urgent|payment|blocked|crash|cannot access|unable to/.test(text) ? 'High'
            : /minor|cosmetic|visual|typo|enhancement/.test(text) ? 'Low' : 'Medium';
    const solutions: Record<string, string[]> = {
        'Technical Issue': ['Check service health and correlate logs with the reported time.', 'Reproduce in a safe environment and capture the request ID.', 'Escalate widespread impact to the incident lead; verify recovery before closing.'],
        'Bug Report': ['Record browser, version, and exact reproduction steps.', 'Compare expected and actual behavior in a minimal reproduction.', 'Add a regression test and verify the fix with the reporter.'],
        'Feature Request': ['Clarify the user outcome and current workaround.', 'Document acceptance criteria and affected workflows.', 'Review scope and priority with the product team.'],
        'Account Issue': ['Verify the account identity using your approved support process.', 'Check account status, access roles, and recent sign-in failures.', 'Guide the user through secure recovery; never request their password.'],
        'General Support': ['Confirm the expected outcome and collect relevant context.', 'Check the knowledge base for an established solution.', 'Share clear next steps and confirm the issue is resolved.'],
    };
    const normalized = description.replace(/\s+/g, ' ').trim();
    return { mock: true, summary: normalized.length > 200 ? normalized.slice(0, 197) + '…' : normalized,
        suggestedCategory, suggestedPriority, recommendedSolutions: solutions[suggestedCategory]! };
}
