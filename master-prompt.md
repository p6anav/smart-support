You are a Principal Full-Stack Architect, Senior Angular Engineer, Backend Engineer, UI Designer and QA Engineer.

MISSION:
Build a complete production-quality AI-Powered Smart Support & Issue Tracking Platform for an Angular technical assessment.

DEADLINE: 120 minutes.

I have uploaded the assessment requirements and Master Prompt Suite. Read both documents completely and treat them as the authoritative specification.

If you have terminal and filesystem access, implement the project directly.

If you are operating as a chat-only AI, generate complete executable setup scripts and source files in sequential batches. Prefer PowerShell-compatible scripts that automatically create files and directories on Windows instead of requiring me to manually create every file.

Do not provide pseudocode, incomplete implementations, or placeholder functions.

========================================
1. TECHNOLOGY STACK
========================================

Frontend:
- Angular 21+
- Standalone components
- Strict TypeScript
- Angular Signals
- Reactive Forms
- Angular HttpClient
- Angular SSR and hydration
- Native CSS
- Lightweight SVG/HTML charts

Backend:
- Node.js
- Express
- TypeScript
- PostgreSQL
- Prisma ORM
- Zod validation
- REST API

Infrastructure:
- Docker Compose for PostgreSQL
- Environment variables
- Git

AI:
- Dedicated deterministic mock AI service
- No paid API or API key required
- Explicitly identify mock AI responses

Do not use:
- NgRx
- Heavy chart libraries
- Authentication modules
- Unnecessary microservices
- Redis
- RabbitMQ
- Unnecessary dependencies

========================================
2. PROJECT STRUCTURE
========================================

smart-support/
  frontend/
    src/
      app/
        core/
          models/
          services/
          state/
          utils/
        shared/
          components/
        layout/
        features/
          dashboard/
          tickets/
        app.config.ts
        app.routes.ts
        app.routes.server.ts
  backend/
    src/
      config/
      controllers/
      services/
      repositories/
      routes/
      middleware/
      validators/
      utils/
      app.ts
      server.ts
    prisma/
      schema.prisma
      seed.ts
    sql/
      001_schema.sql
      002_seed.sql
    tests/
    .env.example
  docs/
    API.md
    PERFORMANCE.md
  docker-compose.yml
  README.md
  AI_WORKFLOW_REPORT.md
  .gitignore

Strict modularity:
- Backend source files under 280 lines.
- Angular store/domain files under 260 lines.
- Angular shell and AI service files under 250 lines.
- Feature UI files under 270 lines.
- Separate templates, styles and logic where necessary.
- Never create giant monolithic files.

========================================
3. DESIGN SYSTEM
========================================

Application name: SupportDesk AI

Design inspiration:
- Linear
- Zendesk Agent Workspace
- GitHub Issues

Create a premium enterprise SaaS interface.

Use exact assessment design tokens:

--surface-canvas: #F8FAFC;
--surface-card: #FFFFFF;
--border: #CBD5E1;
--ink-primary: #0F172A;
--brand-cobalt: #0369A1;
--priority-critical: #B91C1C;
--priority-critical-bg: #FEF2F2;
--priority-high: #B45309;
--priority-high-bg: #FFFBEB;
--status-resolved: #15803D;
--status-resolved-bg: #F0FDF4;

Design rules:
- Crisp 1px structural borders.
- Zero box shadows.
- No gradients.
- No glassmorphism.
- No neon effects.
- Clean typography.
- Tabular numerals for IDs and statistics.
- Consistent spacing.
- Accessible SVG icons.
- Responsive desktop and mobile layouts.
- WCAG 2.2 AA accessibility.
- Keyboard navigation.
- Visible focus indicators.
- Status and priority must never rely on color alone.

Layout:
- Compact enterprise sidebar.
- Dashboard navigation.
- Tickets navigation.
- Create Ticket action.
- Live ticket count.
- Top header with search and page context.
- Spacious workspace.
- Reusable cards, tables and badges.

========================================
4. PHASE ONE: DATABASE AND BACKEND
========================================

Create PostgreSQL database schema.

TABLE: users

Fields:
- id UUID primary key
- name
- email unique
- role: AGENT, LEAD, ADMIN
- avatar_initials

TABLE: tickets

Fields:
- id VARCHAR primary key, e.g. SUP-1001
- title
- description
- category
- priority
- status
- assigned_user_id nullable foreign key
- created_at
- updated_at
- due_date

Categories:
- Technical Issue
- Bug Report
- Feature Request
- Account Issue
- General Support

Priorities:
- Low
- Medium
- High
- Critical

Statuses:
- Open
- In Progress
- Resolved
- Closed

TABLE: ticket_activities

Fields:
- id UUID primary key
- ticket_id foreign key with cascade delete
- actor_name
- type
- content
- metadata JSONB
- created_at

Activity types:
- COMMENT
- STATUS_CHANGE
- ASSIGNMENT_CHANGE
- CREATED
- UPDATED

Document UPDATED as an additional activity type for auditing edits.

Seed:
- 5 realistic support users
- 18 realistic tickets
- All categories represented
- All priorities represented
- All statuses represented
- Overdue tickets
- High-priority tickets
- Comments and assignment history
- Historical resolution events covering six months

Use dates relative to the seed execution date so overdue and upcoming tickets remain meaningful.

Provide both Prisma schema and SQL schema/seed artifacts.

Ensure schema and seed scripts are consistent.

API ENDPOINTS:

GET /api/health
GET /api/users
GET /api/tickets
GET /api/tickets/:id
POST /api/tickets
PUT /api/tickets/:id
DELETE /api/tickets/:id
PATCH /api/tickets/:id/status
PATCH /api/tickets/:id/assignment
POST /api/tickets/:id/comments
GET /api/dashboard/summary
POST /api/ai/analyze

GET /api/tickets:
- Return tickets with embedded activities.
- Support search by title or ID.
- Support category filtering.
- Support status filtering.
- Support priority filtering.
- Support assigned user filtering.
- Support date range filtering.
- Support sorting.

POST /api/tickets:
- Validate payload.
- Generate unique SUP-XXXX ticket ID safely.
- Avoid ID collisions during concurrent requests.
- Create initial CREATED activity.
- Return complete ticket.

PUT /api/tickets/:id:
- Update editable fields.
- Record changes in activity timeline.
- Return complete updated ticket.

PATCH status:
- Validate status.
- Record previous and new status.
- Update timestamp.
- Return complete updated ticket with activities.

PATCH assignment:
- Validate assigned user.
- Support unassigned tickets.
- Record previous and new assignment.
- Return updated ticket with activities.

POST comments:
- Reject empty comments.
- Create COMMENT activity.
- Update ticket updated_at.
- Return updated ticket with activities.

DELETE:
- Delete ticket and related activities.
- Return correct HTTP response.

Dashboard summary:
- Total tickets
- Status counts
- Priority counts
- High-priority count
- Overdue count
- Recent tickets
- Six-month resolution statistics

Calculate historical resolution statistics from actual resolution activity timestamps, not arbitrary updated_at values.

Backend architecture:
Routes -> Controllers -> Services -> Repositories -> Database

Security and reliability:
- Zod request validation.
- Centralized error handling.
- Correct HTTP status codes.
- Prisma parameterized queries.
- Database transactions for mutations and audit events.
- Configurable CORS.
- Environment variable validation.
- No hardcoded secrets.
- No stack traces exposed in production.
- Validate dates and enum values.
- Consistent camelCase JSON API responses.
- Use consistent UTC timestamps.
- Handle date-only due dates without timezone errors.

========================================
5. PHASE TWO: ANGULAR DOMAIN AND STORE
========================================

Create strict TypeScript types:

TicketCategory
TicketPriority
TicketStatus
ActivityType
Ticket
TicketActivity
TeamMember
TicketFilterState
AiAnalysisResult
CreateTicketDto
UpdateTicketDto

Create TicketApiService and UserApiService.

All API communication must occur through dedicated services.

Create TicketStore:

@Injectable({ providedIn: 'root' })

Private writable signals:

_tickets
_teamMembers
_selectedTicketId
_filters
_loading
_mutating
_error

Expose public readonly state using:
.asReadonly()
computed()

Components must never directly modify store state.

Required computed signals:

filteredTickets:
- Search title or ticket ID
- Category filter
- Status filter
- Priority filter
- Assigned user filter
- Date range
- Sorting by creation date, priority weight or status
- Ascending and descending order

selectedTicket:
- Derive from selected ticket ID and centralized tickets.

dashboardStats:
- Total tickets
- Open count
- In Progress count
- Resolved count
- Closed count
- Priority distribution
- High and Critical count
- Overdue tickets
- Recent five updated tickets
- Monthly resolution summary
- Ticket creation trends

Overdue logic:
- Due date has passed.
- Exclude Resolved and Closed tickets.

Required store methods:

loadTickets()
loadTeamMembers()
selectTicket(id)
createTicket(dto)
updateTicket(id, dto)
deleteTicket(id)
updateStatus(id, status)
assignTicket(id, userId)
addComment(id, comment)
updateFilters(partial)
resetFilters()

State management rules:
- Store is single source of truth.
- Use immutable map/filter/spread updates.
- No array.push() on existing state.
- No duplicated ticket arrays in components.
- Update store only after successful API response.
- Use returned ticket objects to synchronize activities.
- No redundant GET refetch after mutations.
- Maintain loading and error states.
- Avoid duplicate initial requests.
- Support direct navigation to ticket details.
- Preserve search, filter and sorting across navigation.
- Synchronize filters with sessionStorage in browser only.
- Protect browser-only APIs during SSR.
- Derive dashboard statistics from centralized ticket state.
- Do not independently store dashboard counts.

========================================
6. PHASE THREE: AI SERVICE AND SSR
========================================

Backend AI endpoint:

POST /api/ai/analyze

Input:
{
  title: string,
  description: string
}

Output:
{
  summary: string,
  suggestedCategory: string,
  suggestedPriority: string,
  recommendedSolutions: string[]
}

Implement deterministic mock AI using:
- Keyword classification
- Severity rules
- Concise description summaries
- Category-specific troubleshooting suggestions

Example:
Payment failure affecting all customers -> Critical.
Minor visual issue -> Low.
Feature enhancement -> Feature Request.

Do not generate fake confidence percentages.

Angular AiAssistantService:

Private signals:
_analyzing
_aiError
_lastSuggestion

Expose readonly signals.

Methods:
analyzeDraftTicket(title, description)
generateResolutionAdvice(ticket)
retry()

Requirements:
- Loading state
- Success state
- Error state
- Retry
- Prevent stale responses from replacing newer requests.
- User confirmation before applying suggested category or priority.

Angular configuration:

provideHttpClient(withFetch())
provideClientHydration(withEventReplay())

Lazy-loaded routes:

/dashboard
/tickets
/tickets/new
/tickets/:id
/tickets/:id/edit

Redirect root to /dashboard.

Configure wildcard fallback.

Use loadComponent for lazy loading.

Configure SSR/hybrid rendering.

Ensure backend API calls work from browser and SSR server.

Use environment-based API configuration.

Provide:
- Angular development proxy configuration.
- Production SSR execution commands.
- No browser-only API crashes during SSR.
- No hydration mismatches.

========================================
7. PHASE FOUR: ALL FEATURE SCREENS
========================================

SCREEN 1: DASHBOARD

Header:
- Dashboard
- Short workspace description
- Create Ticket button

KPI cards:
- Total
- Open
- In Progress
- Resolved
- Closed
- High Priority
- Overdue

Charts:
- Ticket status distribution
- Priority distribution
- Ticket creation trends
- Monthly resolution summary

Additional sections:
- High-priority tickets
- Overdue tickets
- Recently updated tickets

All values derived from TicketStore.

Clicking a ticket opens its details.

Use lightweight SVG/HTML charts.
Provide accessible table alternatives.

SCREEN 2: TICKET LIST

Header:
- Tickets
- Total result count
- Create Ticket button

Filters:
- Search title or ID
- Category
- Status
- Priority
- Assigned user
- Date from
- Date to
- Sort field
- Sort direction
- Clear filters

Table columns:
- Ticket ID
- Title
- Category
- Priority
- Status
- Assignee
- Created date
- Updated date
- Due date
- Actions

Actions:
- View
- Edit
- Delete

Include:
- Loading skeleton
- Error and retry
- Empty results
- Responsive table
- Accessible action controls

Preserve filters when navigating to details and back.

SCREEN 3: CREATE TICKET

Reactive Form:
- Title
- Description
- Category
- Priority
- Status
- Assigned user
- Due date

Validation:
- Required fields
- Description minimum 10 characters
- Due date today or future
- Meaningful inline error messages
- Prevent duplicate submissions

AI assistance panel:
- Analyze description button
- Summary
- Suggested category
- Suggested priority
- Recommended solutions
- Apply suggestions button
- Loading and error states

Actions:
- Cancel
- Create Ticket

SCREEN 4: TICKET DETAILS

Header:
- Ticket ID
- Ticket title
- Priority badge
- Status badge
- Category
- Edit button
- Delete button

Metadata:
- Assigned user
- Created date
- Updated date
- Due date

Main content:
- Full description
- Status selector
- Assignee selector
- Comment composer
- Conversation history

Secondary panel:
- AI Resolution Advisor
- Generate advice button
- Suggested solutions
- Activity timeline

Activity timeline:
- Ticket creation
- Comments
- Status changes
- Assignment changes
- Ticket edits
- Actor
- Timestamp
- Previous and new values where applicable

Status and assignment changes must immediately update the store, dashboard and ticket list.

Delete requires confirmation.

SCREEN 5: EDIT TICKET

Reuse TicketFormPageComponent.

Detect create/edit mode through route parameters.

Load existing ticket values.

Allow editing:
- Title
- Description
- Category
- Priority
- Status
- Assigned user
- Due date

Use appropriate status and assignment operations to preserve audit history.

Handle existing overdue tickets consistently and document the chosen validation behavior.

Save changes and navigate to ticket details.

SHARED COMPONENTS:

AppShellComponent
SidebarComponent
HeaderComponent
PriorityBadgeComponent
StatusBadgeComponent
KpiCardComponent
TrendChartComponent
TicketTableComponent
StateBannerComponent
ConfirmDialogComponent
AiAssistantPanelComponent
ActivityTimelineComponent

Use:
- ChangeDetectionStrategy.OnPush
- @if
- @for with track
- Accessible semantic HTML
- Proper form labels
- Keyboard-accessible controls
- Responsive CSS

========================================
8. PHASE FIVE: TESTING
========================================

Write actual executable unit tests.

TicketStore tests:
- Initial ticket loading
- Combined search and filters
- Sorting
- Dashboard counts
- Overdue detection
- Immutable state updates
- Successful status changes
- Activity synchronization
- Failed API operations
- Filter persistence

Ticket form tests:
- Required field validation
- Description minimum length
- Past due-date rejection
- Valid submission
- Applying AI suggestions

AI service tests:
- Loading state
- Successful response
- HTTP error state
- Retry
- Stale response handling

Backend tests:
- Invalid request validation
- Ticket creation
- Status changes
- Assignment changes
- Comments
- Delete cascade
- Dashboard calculations
- Mock AI classification

Use Angular-compatible testing tools and Node.js backend tests.

Run tests and fix failures.

========================================
9. PHASE SIX: DOCUMENTATION
========================================

Create README.md with:

- Project overview
- Features
- Technology stack
- Architecture
- Prerequisites
- PostgreSQL setup
- Docker Compose commands
- Environment configuration
- Database migration and seed commands
- Frontend execution
- Backend execution
- SSR execution
- Production build
- Testing commands
- API reference
- Known limitations

Create docs/API.md:
- Every endpoint
- Request payloads
- Response examples
- Status codes
- Validation rules

Create AI_WORKFLOW_REPORT.md:
- AI tools used
- Actual prompts used
- Agentic development workflow
- Features implemented with AI
- Actual code review findings
- Bugs identified
- Bugs corrected
- Tests performed
- Rejected AI suggestions
- Architectural decisions
- Limitations

Document that Codex reached its usage limit and DeepSeek was used to continue, if this reflects the actual workflow.

Do not fabricate code review findings or test results.

Create docs/PERFORMANCE.md:
- Actual Lighthouse results if executed
- Performance optimizations
- Accessibility considerations
- SSR verification
- Remaining improvements

Target Lighthouse performance and accessibility scores of 95+.

Do not claim these scores without measuring them.

========================================
10. FINAL ACCEPTANCE CRITERIA
========================================

The application must demonstrate:

- All five required routes.
- Complete ticket CRUD.
- Persistent PostgreSQL database.
- Status changes.
- Assignment changes.
- Comments.
- Activity timeline.
- All filters and sorting.
- Real dashboard statistics.
- Dedicated AI service.
- AI loading and error handling.
- Angular Signals.
- Private writable signals.
- Readonly public state.
- Computed derived state.
- Immutable updates.
- Shared reactive updates.
- Persistent filter state.
- Reactive Forms.
- HttpClient.
- Lazy-loaded routes.
- SSR/hybrid rendering.
- OnPush change detection.
- Tracked lists.
- Reusable components.
- Accessible UI.
- Unit tests.
- README.
- API documentation.
- AI workflow report.
- Lighthouse report.
- Meaningful Git commit history.

========================================
11. EXECUTION STRATEGY
========================================

Time allocation:

Backend and database: 25 minutes
Angular store: 20 minutes
SSR and AI service: 15 minutes
Feature UI: 30 minutes
Testing and documentation: 20 minutes
Final verification: 10 minutes

Total: 120 minutes.

Execute phases sequentially.

Do not ask unnecessary questions.

Choose compatible stable dependency versions.

Inspect existing files before creating replacements.

If operating as chat-only AI:

1. Generate a PowerShell setup script for Phase 1.
2. Use file-writing commands to generate complete source files.
3. Provide exact terminal commands.
4. Provide verification commands.
5. Stop at a clean phase boundary.
6. When I reply NEXT, generate the next phase.
7. Maintain identical API contracts and file paths across phases.
8. Do not regenerate previous working files unless fixing an issue.
9. Keep explanations short and prioritize executable code.
10. Never truncate a file halfway through.

If operating as an autonomous coding agent:

1. Execute commands directly.
2. Create actual files.
3. Run builds.
4. Run tests.
5. Fix errors.
6. Make meaningful Git commits.
7. Continue until all phases are completed.

Do not claim that files were created, commands were executed or tests passed unless you actually performed those actions.

Start immediately with Phase 1.

Generate the complete backend initialization, database schema, seed data, API implementation and execution instructions.

No preliminary explanation. Start with executable implementation.