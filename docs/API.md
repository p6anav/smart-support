# REST API

Base: `http://localhost:3100/api`. JSON request/response fields use camelCase. All timestamps are UTC ISO 8601. `dueDate` accepts `YYYY-MM-DD` or null, and is returned as a UTC midnight ISO timestamp or null. No authentication is implemented, as required by the assessment.

## Models

```json
{
  "id": "SUP-1001",
  "title": "Payment gateway failure",
  "description": "Customers cannot complete checkout.",
  "category": "Technical Issue",
  "priority": "Critical",
  "status": "Open",
  "assignedUserId": null,
  "dueDate": "2026-12-01T00:00:00.000Z",
  "createdAt": "2026-11-30T09:00:00.000Z",
  "updatedAt": "2026-11-30T09:00:00.000Z",
  "activities": [{
    "id": "20000000-0000-4000-8000-000000000001",
    "ticketId": "SUP-1001",
    "actorName": "Workspace agent",
    "type": "CREATED",
    "content": "Created this ticket",
    "metadata": {"status": "Open"},
    "createdAt": "2026-11-30T09:00:00.000Z"
  }]
}
```

Categories: `Technical Issue`, `Bug Report`, `Feature Request`, `Account Issue`, `General Support`.
Priorities: `Low`, `Medium`, `High`, `Critical`.
Statuses: `Open`, `In Progress`, `Resolved`, `Closed`.
Activity types: `CREATED`, `COMMENT`, `STATUS_CHANGE`, `ASSIGNMENT_CHANGE`, and **`UPDATED`**, an additional audit event for title/description/category/priority/deadline edits. Status and assignment metadata contain `previous` and `next`; UPDATED metadata maps changed field names to `{previous,next}`.

## Endpoints

| Method and path | Input | Success response |
| --- | --- | --- |
| `GET /health` | None | 200 `{ "status":"ok", "database":"connected", "ai":"deterministic-mock" }`; queries the database |
| `GET /users` | None | 200 user array, sorted by name |
| `GET /tickets` | Optional query filters below | 200 complete ticket array including activities |
| `GET /tickets/:id` | Ticket ID | 200 complete ticket; 404 if missing |
| `POST /tickets` | Create payload below | 201 complete ticket with CREATED activity |
| `PUT /tickets/:id` | Partial create fields | 200 complete updated ticket with audit events |
| `DELETE /tickets/:id` | Ticket ID | 204, no response body; activities deleted by FK cascade |
| `PATCH /tickets/:id/status` | `{"status":"In Progress"}` | 200 complete ticket with STATUS_CHANGE event |
| `PATCH /tickets/:id/assignment` | `{"assignedUserId":"10000000-0000-4000-8000-000000000002"}` or null | 200 complete ticket with ASSIGNMENT_CHANGE event |
| `POST /tickets/:id/comments` | `{"content":"Investigating the checkout logs."}` | 201 complete ticket with COMMENT event |
| `GET /dashboard/summary` | None | 200 summary below |
| `POST /ai/analyze` | `{"title":"Payment failure","description":"Checkout is failing for all customers."}` | 200 mock analysis below |

A user object includes `id`, `name`, `email`, `role` (`AGENT`, `LEAD`, `ADMIN`), and `avatarInitials`. Assignment to an unknown UUID returns 422. Null unassigns a ticket. Repeating the same status/assignment does not add a duplicate change event.

### Create / edit

```json
{
  "title": "Payment gateway failure",
  "description": "Customers cannot complete checkout.",
  "category": "Technical Issue",
  "priority": "Critical",
  "status": "Open",
  "assignedUserId": null,
  "dueDate": "2026-12-01"
}
```

Title: trimmed, 3–160 characters. Description: trimmed, 10–20,000 characters. Category and priority required on create. Status defaults to Open; assignment/deadline default to null. Unknown payload properties are rejected. Due dates must be real calendar dates today or later in UTC. An edit may retain an existing overdue date; it may not replace it with a different past date. Partial edits only alter supplied fields. Comments are trimmed and must contain 1–10,000 characters. Maximum JSON body size is 64 KB.

### List query

`GET /tickets?search=payment&category=Technical%20Issue&status=Open&priority=Critical&assignedUserId=unassigned&dateFrom=2026-11-01&dateTo=2026-11-30&sort=priority&direction=desc`

All filters combine using AND. Search matches title or ID, case-insensitively. Assignment accepts a UUID or `unassigned`. Dates inclusively filter **creation date**, in UTC. A reversed range is invalid. `sort`: `createdAt` (default), `updatedAt`, `priority`, `status`; `direction`: `desc` (default) or `asc`. Priority order Low → Medium → High → Critical; status order Open → In Progress → Resolved → Closed. The additional query value `priority=high-priority` selects both High and Critical, matching the dashboard queue link. Create/edit payloads still accept only individual priorities. No pagination in this assessment version.

### Dashboard

```json
{
  "total": 18,
  "statusCounts": {"Open": 7,"In Progress": 4,"Resolved": 4,"Closed": 3},
  "priorityCounts": {"Low": 5,"Medium": 6,"High": 5,"Critical": 2},
  "highPriorityCount": 7,
  "overdueCount": 3,
  "recentTickets": [],
  "monthlyResolutions": [{"month":"2026-06","count":1}]
}
```

The above is a structural example, not a fixed seed assertion. Actual totals reflect current records; recentTickets contains up to five complete tickets and monthlyResolutions always contains six UTC months, including zero-count months. A ticket is counted once per month containing an actual STATUS_CHANGE to Resolved; arbitrary updatedAt changes are not resolution events. Reopened/re-resolved tickets can count in different months. Overdue excludes Resolved and Closed. High priority includes both High and Critical regardless of status.

### Mock AI

```json
{
  "mock": true,
  "summary": "Checkout is failing for all customers.",
  "suggestedCategory": "Technical Issue",
  "suggestedPriority": "Critical",
  "recommendedSolutions": ["Check service health and correlate logs with the reported time."]
}
```

Actual recommendations contain three category-specific steps. Classification uses deterministic keyword and severity rules. Summaries normalize whitespace and truncate to at most 200 characters. No model confidence percentages or external API calls. Title/description use the same validation bounds as tickets. Suggestions require a separate explicit UI action before application.

## Errors

```json
{"message":"Validation failed","issues":[{"path":["title"],"message":"..."}]}
```

400 malformed JSON; 404 missing ticket/endpoint; 409 conflicting database reference/unique constraint; 413 body too large; 422 invalid input; 500 unexpected/database failure. The production SSR proxy returns 502 if the backend is unreachable. No error stack is returned. Backend CORS origins are configured with comma-separated `CORS_ORIGIN`. SQL values are passed through Prisma parameterization.
