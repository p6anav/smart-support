import {connect} from './cdp.mjs';
import {writeFileSync} from 'node:fs';
const c=await connect(process.env.AUDIT_ORIGIN || 'http://localhost:4200');await c.send('Page.enable');await c.send('Runtime.enable');await c.send('Network.enable');await c.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
const result={};const marker='FAILURE-AUDIT-'+Date.now();let id;
try{
 const response=await fetch('http://127.0.0.1:3100/api/tickets',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({title:marker,description:'Temporary audit of failed controls and AI resolution advice.',category:'Technical Issue',priority:'Medium'})});
 const created=await response.json();if(response.status!==201)throw Error(JSON.stringify(created));id=created.id;
 await c.navigate('/tickets/'+id);await c.wait('!!document.querySelector("#detail-status")','status control');await new Promise(r=>setTimeout(r,500));
 await c.click('.btn-ai');await c.wait('!!document.querySelector(".ai-result")','resolution advice');result.resolutionAdvisor={heading:await c.evaluate('document.querySelector(".ai-heading h2").textContent'),solutions:await c.evaluate('document.querySelectorAll(".ai-result li").length')};
 c.on(event=>{if(event.method==='Fetch.requestPaused')void c.send('Fetch.fulfillRequest',{requestId:event.params.requestId,responseCode:503,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from('{"message":"Audit simulated mutation failure"}').toString('base64')});});
 await c.send('Fetch.enable',{patterns:[{urlPattern:'*/api/tickets/'+id+'/status',requestStage:'Request'},{urlPattern:'*/api/tickets/'+id+'/assignment',requestStage:'Request'}]});
 await c.fill('#detail-status','In Progress');await c.wait('!!document.querySelector(".error-banner")','status failure');await new Promise(r=>setTimeout(r,400));
 result.failedStatus=await c.evaluate('({displayedSelector:document.querySelector("#detail-status").value,header:document.querySelector("app-status-badge").textContent,store:window.ng?.getComponent(document.querySelector("app-ticket-detail"))?.ticket().status,error:document.querySelector(".error-banner").textContent})');
 const users=await(await fetch('http://127.0.0.1:3100/api/users')).json();await c.fill('#detail-assignee',users[0].id);await new Promise(r=>setTimeout(r,500));
 result.failedAssignment=await c.evaluate('({displayedSelector:document.querySelector("#detail-assignee").value,store:window.ng?.getComponent(document.querySelector("app-ticket-detail"))?.ticket().assignedUserId,error:document.querySelector(".error-banner").textContent})');
 await c.send('Fetch.disable');result.database=await(await fetch('http://127.0.0.1:3100/api/tickets/'+id)).json();result.database={status:result.database.status,assignedUserId:result.database.assignedUserId};
}catch(e){result.error=e.stack}finally{await c.send('Fetch.disable');if(id)await fetch('http://127.0.0.1:3100/api/tickets/'+id,{method:'DELETE'});writeFileSync('docs/audit/failure-ui-results.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));c.close();}
