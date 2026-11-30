import { seedUsers, seedTickets } from '../dist/prisma/seed-data.js';
import { writeFileSync } from 'node:fs';
const quote = v => v === null ? 'NULL' : "'" + String(v).replaceAll("'", "''") + "'";
const users = seedUsers.map(u => `(${[u.id,u.name,u.email,u.role,u.avatarInitials].map(quote).join(',')})`).join(',\n');
const tickets = seedTickets.map((t,i) => `(${[i,...t].map(v => typeof v === 'number' ? v : quote(v)).join(',')})`).join(',\n');
const sql = `-- Generated from prisma/seed-data.ts. Relative dates match Prisma seed semantics.
BEGIN;
INSERT INTO users(id,name,email,role,avatar_initials) VALUES
${users}
ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,email=EXCLUDED.email,role=EXCLUDED.role,avatar_initials=EXCLUDED.avatar_initials;
CREATE TEMP TABLE seed_input(i int,title text,description text,category text,priority text,status text) ON COMMIT DROP;
INSERT INTO seed_input VALUES
${tickets};
CREATE TEMP TABLE seed_new ON COMMIT DROP AS SELECT s.* FROM seed_input s WHERE NOT EXISTS(SELECT 1 FROM tickets t WHERE t.id='SUP-' || (1001+s.i)::text);
INSERT INTO tickets(id,title,description,category,priority,status,assigned_user_id,created_at,updated_at,due_date)
SELECT 'SUP-' || (1001+i)::text,title,description,category,priority,status,
CASE WHEN i%7=0 THEN NULL ELSE ('10000000-0000-4000-8000-' || lpad((i%5+1)::text,12,'0'))::uuid END,
CASE WHEN status IN ('Resolved','Closed') THEN date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' - make_interval(months=>i%6) - interval '4 days' ELSE now()-make_interval(days=>i+1) END,
CASE WHEN status IN ('Resolved','Closed') THEN date_trunc('month',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' - make_interval(months=>i%6) ELSE now()-make_interval(hours=>i) END,
(now() AT TIME ZONE 'UTC')::date + CASE WHEN i%4=0 THEN -2 ELSE i%5+1 END FROM seed_new;
INSERT INTO ticket_activities(ticket_id,actor_name,type,content,metadata,created_at)
SELECT t.id,'Alex Morgan','CREATED','Created this ticket','{"status":"Open"}',t.created_at FROM tickets t JOIN seed_new s ON t.id='SUP-' || (1001+s.i)::text;
INSERT INTO ticket_activities(ticket_id,actor_name,type,content,metadata,created_at)
SELECT t.id,'Priya Sharma','ASSIGNMENT_CHANGE','Assigned ticket to a team member',jsonb_build_object('previous',NULL,'next',t.assigned_user_id),t.created_at+interval '1 minute' FROM tickets t JOIN seed_new s ON t.id='SUP-' || (1001+s.i)::text WHERE t.assigned_user_id IS NOT NULL;
INSERT INTO ticket_activities(ticket_id,actor_name,type,content,created_at)
SELECT t.id,u.name,'COMMENT',CASE WHEN t.status IN ('Resolved','Closed') THEN 'Verified the solution with the customer and confirmed recovery.' ELSE 'Investigating this issue. I will share an update after reproducing the reported behavior.' END,t.created_at+interval '2 minutes' FROM tickets t JOIN seed_new s ON t.id='SUP-' || (1001+s.i)::text JOIN users u ON u.id=('10000000-0000-4000-8000-' || lpad((s.i%5+1)::text,12,'0'))::uuid;
INSERT INTO ticket_activities(ticket_id,actor_name,type,content,metadata,created_at)
SELECT t.id,'Priya Sharma','STATUS_CHANGE','Changed status from In Progress to Resolved','{"previous":"In Progress","next":"Resolved"}',t.updated_at FROM tickets t JOIN seed_new s ON t.id='SUP-' || (1001+s.i)::text WHERE t.status IN ('Resolved','Closed');
INSERT INTO ticket_activities(ticket_id,actor_name,type,content,metadata,created_at)
SELECT t.id,'Alex Morgan','STATUS_CHANGE','Changed status from Resolved to Closed','{"previous":"Resolved","next":"Closed"}',t.updated_at+interval '1 minute' FROM tickets t JOIN seed_new s ON t.id='SUP-' || (1001+s.i)::text WHERE t.status='Closed';
SELECT setval('ticket_number_seq',GREATEST(1018,(SELECT COALESCE(MAX(substring(id from 5)::int),1018) FROM tickets)));
COMMIT;
`;
writeFileSync(new URL('../sql/002_seed.sql', import.meta.url), sql);
console.log('Generated sql/002_seed.sql from shared seed fixtures.');
