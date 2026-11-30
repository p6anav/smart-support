import {config} from 'dotenv';import {PrismaClient} from '@prisma/client';import {writeFileSync} from 'node:fs';
config({path:'backend/.env',quiet:true});const db=new PrismaClient(),results={};const marker='ROLLBACK-AUDIT-'+Date.now();
try{
 results.before=await db.ticket.count();
 try{await db.$transaction(async tx=>{await tx.ticket.create({data:{title:marker,description:'Actual database rollback verification.',category:'Technical Issue',priority:'Low',status:'Open'}});await tx.ticketActivity.create({data:{ticketId:'SUP-AUDIT-MISSING',actorName:'Audit',type:'COMMENT',content:'Force FK rejection after parent insert.'}});});}catch(e){results.rollbackErrorCode=e.code;}
 results.rollbackTicketCount=await db.ticket.count({where:{title:marker}});results.after=await db.ticket.count();
 results.migrations=await db.$queryRaw`SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at`;
 results.columns=await db.$queryRaw`SELECT table_name,column_name,data_type FROM information_schema.columns WHERE table_schema='public' AND table_name IN ('users','tickets','ticket_activities') ORDER BY table_name,ordinal_position`;
 results.resolutionMonths=await db.$queryRaw`SELECT to_char(created_at AT TIME ZONE 'UTC','YYYY-MM') AS month, count(DISTINCT ticket_id)::int AS tickets FROM ticket_activities WHERE type='STATUS_CHANGE' AND metadata->>'next'='Resolved' GROUP BY 1 ORDER BY 1`;
 console.log(JSON.stringify({before:results.before,rollbackErrorCode:results.rollbackErrorCode,rollbackTicketCount:results.rollbackTicketCount,after:results.after,resolutionMonths:results.resolutionMonths},null,2));
}finally{await db.$disconnect();writeFileSync('docs/audit/database-results.json',JSON.stringify(results,null,2));}
