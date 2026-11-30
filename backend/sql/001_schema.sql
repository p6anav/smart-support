CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TYPE "UserRole" AS ENUM ('AGENT', 'LEAD', 'ADMIN');
CREATE TYPE "ActivityType" AS ENUM ('COMMENT', 'STATUS_CHANGE', 'ASSIGNMENT_CHANGE', 'CREATED', 'UPDATED');
CREATE SEQUENCE ticket_number_seq START 1001;
CREATE TABLE users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
 role "UserRole" NOT NULL DEFAULT 'AGENT', avatar_initials TEXT NOT NULL
);
CREATE TABLE tickets (
 id VARCHAR(32) PRIMARY KEY DEFAULT ('SUP-' || nextval('ticket_number_seq')::text),
 title VARCHAR(160) NOT NULL, description TEXT NOT NULL,
 category TEXT NOT NULL CHECK (category IN ('Technical Issue','Bug Report','Feature Request','Account Issue','General Support')),
 priority TEXT NOT NULL CHECK (priority IN ('Low','Medium','High','Critical')),
 status TEXT NOT NULL DEFAULT 'Open' CHECK (status IN ('Open','In Progress','Resolved','Closed')),
 assigned_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 created_at TIMESTAMPTZ(3) NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT now(), due_date DATE
);
CREATE TABLE ticket_activities (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), ticket_id VARCHAR(32) NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
 actor_name TEXT NOT NULL, type "ActivityType" NOT NULL, content TEXT NOT NULL,
 metadata JSONB NOT NULL DEFAULT '{}', created_at TIMESTAMPTZ(3) NOT NULL DEFAULT now()
);
CREATE INDEX tickets_status_priority_idx ON tickets(status,priority);
CREATE INDEX tickets_created_at_idx ON tickets(created_at);
CREATE INDEX tickets_assigned_user_id_idx ON tickets(assigned_user_id);
CREATE INDEX ticket_activities_ticket_id_created_at_idx ON ticket_activities(ticket_id,created_at);
