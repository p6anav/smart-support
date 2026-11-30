import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { TeamMember, TicketActivity } from '../../core/models/ticket';
@Component({ selector: 'app-activity-timeline', imports: [DatePipe], changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: './activity-timeline.component.html',
    styleUrl: './activity-timeline.component.css' })
export class ActivityTimelineComponent {
    readonly activities = input.required<TicketActivity[]>();
    readonly members = input<TeamMember[]>([]);
    private value(key: string, value: unknown): string {
        if (key === 'assignedUserId' || key === 'ASSIGNMENT_CHANGE')
            return value ? this.members().find(member => member.id === value)?.name || 'Former team member' : 'Unassigned';
        return value === null || value === undefined || value === '' ? 'Not set' : String(value);
    }
    describe(activity: TicketActivity): string {
        if (activity.type === 'ASSIGNMENT_CHANGE')
            return `Assigned from ${this.value(activity.type, activity.metadata['previous'])} to ${this.value(activity.type, activity.metadata['next'])}`;
        return activity.content;
    }
    changes(activity: TicketActivity): string[] {
        if (activity.type === 'ASSIGNMENT_CHANGE')
            return [this.describe(activity)];
        if (activity.type === 'STATUS_CHANGE')
            return [`${this.value('status', activity.metadata['previous'])} → ${this.value('status', activity.metadata['next'])}`];
        return Object.entries(activity.metadata).map(([key, change]) => {
            const values = change as {
                previous?: unknown;
                next?: unknown;
            };
            const label = ({ dueDate: 'Due date', title: 'Title', description: 'Description', category: 'Category', priority: 'Priority' } as Record<string, string>)[key] || key;
            return `${label}: ${this.value(key, values.previous)} → ${this.value(key, values.next)}`;
        });
    }
}
