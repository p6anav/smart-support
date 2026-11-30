-- Generated from prisma/seed-data.ts. Relative dates match Prisma seed semantics.
BEGIN;
INSERT INTO users(id,name,email,role,avatar_initials) VALUES
('10000000-0000-4000-8000-000000000001','Alex Morgan','alex@supportdesk.test','ADMIN','AM'),
('10000000-0000-4000-8000-000000000002','Priya Sharma','priya@supportdesk.test','LEAD','PS'),
('10000000-0000-4000-8000-000000000003','James Wilson','james@supportdesk.test','AGENT','JW'),
('10000000-0000-4000-8000-000000000004','Sofia Chen','sofia@supportdesk.test','AGENT','SC'),
('10000000-0000-4000-8000-000000000005','Daniel Kim','daniel@supportdesk.test','AGENT','DK')
ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name,email=EXCLUDED.email,role=EXCLUDED.role,avatar_initials=EXCLUDED.avatar_initials;
CREATE TEMP TABLE seed_input(i int,title text,description text,category text,priority text,status text) ON COMMIT DROP;
INSERT INTO seed_input VALUES
(0,'Payment gateway failing for all customers','Customers receive a 502 error during checkout. Payment failure affects all customers in production; orders cannot be completed.','Technical Issue','Critical','Open'),
(1,'Dashboard analytics not loading','The analytics dashboard stays on its loading state after selecting the last 30 days. Reproduced in Chrome and Firefox.','Bug Report','High','In Progress'),
(2,'Unable to reset account password','Password reset emails are not arriving for verified company accounts. The user has checked their spam folder.','Account Issue','High','Open'),
(3,'Add bulk export for ticket reports','Our operations team would like a feature to export filtered support tickets as a CSV for weekly reporting.','Feature Request','Medium','Open'),
(4,'Mobile navigation overlaps content','A minor visual layout issue causes the navigation menu to overlap the page title on small mobile screens.','Bug Report','Low','In Progress'),
(5,'Webhook delivery timing out','Outbound webhook requests time out after ten seconds. Multiple integration partners report missing delivery receipts.','Technical Issue','High','In Progress'),
(6,'How to configure team notifications','Please explain how to configure daily email digests and route notifications to the appropriate support team.','General Support','Low','Open'),
(7,'SSO sign-in fails for new team members','New members are unable to sign in with company SSO. Existing sessions continue working normally.','Account Issue','High','In Progress'),
(8,'Incorrect totals on monthly invoice','The invoice displays an incorrect subtotal when a discount is applied to more than one subscription.','Bug Report','Medium','Resolved'),
(9,'Request custom ticket categories','We would like the ability to create custom categories for our internal support workflows and reporting.','Feature Request','Medium','Open'),
(10,'API rate limit documentation','The integration team needs guidance about request quotas and the recommended retry policy for rate limiting.','General Support','Low','Closed'),
(11,'Production database connection outage','An outage interrupted database connections for all users. The connection pool has been restored and recovery verified.','Technical Issue','Critical','Resolved'),
(12,'Profile avatar fails to upload','Uploading a valid PNG produces an incorrect file type error. The upload works when the same image is saved as JPEG.','Bug Report','Medium','Resolved'),
(13,'Transfer workspace ownership','The current workspace owner is leaving the organization and needs to transfer ownership to an existing administrator.','Account Issue','Medium','Closed'),
(14,'Keyboard shortcuts for agent workspace','Please add support for keyboard shortcuts to move between tickets and quickly change ticket status.','Feature Request','Low','Resolved'),
(15,'Search index returning stale results','Ticket search results show old titles after edits. The index takes more than an hour to refresh.','Technical Issue','Medium','Closed'),
(16,'Getting started with ticket routing','We need help setting up initial team routing rules and understanding the default assignment behavior.','General Support','Low','Resolved'),
(17,'Session expires during active work','Active agents are unexpectedly signed out while writing a response. Changes are lost when the session expires.','Account Issue','High','Open');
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
