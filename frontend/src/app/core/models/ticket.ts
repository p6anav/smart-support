export const CATEGORIES = ['Technical Issue', 'Bug Report', 'Feature Request', 'Account Issue', 'General Support'] as const;
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'] as const;
export const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'] as const;
export type TicketCategory = typeof CATEGORIES[number];
export type TicketPriority = typeof PRIORITIES[number];
export type TicketStatus = typeof STATUSES[number];
export type ActivityType = 'COMMENT' | 'STATUS_CHANGE' | 'ASSIGNMENT_CHANGE' | 'CREATED' | 'UPDATED';
export interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: 'AGENT' | 'LEAD' | 'ADMIN';
    avatarInitials: string;
}
export interface TicketActivity {
    id: string;
    ticketId: string;
    actorName: string;
    type: ActivityType;
    content: string;
    metadata: Record<string, unknown>;
    createdAt: string;
}
export interface Ticket {
    id: string;
    title: string;
    description: string;
    category: TicketCategory;
    priority: TicketPriority;
    status: TicketStatus;
    assignedUserId: string | null;
    createdAt: string;
    updatedAt: string;
    dueDate: string | null;
    activities: TicketActivity[];
}
export interface CreateTicketDto {
    title: string;
    description: string;
    category: TicketCategory;
    priority: TicketPriority;
    status: TicketStatus;
    assignedUserId: string | null;
    dueDate: string | null;
}
export type UpdateTicketDto = Partial<CreateTicketDto>;
export interface TicketFilterState {
    search: string;
    category: string;
    status: string;
    priority: string;
    assignedUserId: string;
    dateFrom: string;
    dateTo: string;
    sort: 'createdAt' | 'updatedAt' | 'priority' | 'status';
    direction: 'asc' | 'desc';
}
export interface AiAnalysisResult {
    mock: true;
    summary: string;
    suggestedCategory: TicketCategory;
    suggestedPriority: TicketPriority;
    recommendedSolutions: string[];
}
