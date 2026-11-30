import {connect} from './cdp.mjs';
import {writeFileSync} from 'node:fs';
const c=await connect(process.env.AUDIT_ORIGIN || 'http://localhost:4200');await c.send('Page.enable');await c.send('Runtime.enable');
const results={};
await c.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await c.navigate('/tickets');
await c.fill('#filter-status','In Progress');await c.fill('#filter-priority','High');
await c.navigate('/tickets/SUP-1001');await new Promise(r=>setTimeout(r,500));await c.click('.back-link');await c.wait('!!document.querySelector("#filter-status")','restored controls');
results.filterMismatch=await c.evaluate('({persisted:JSON.parse(sessionStorage.getItem("supportdesk.filters")),displayedStatus:document.querySelector("#filter-status").value,displayedPriority:document.querySelector("#filter-priority").value,store:window.ng?.getComponent(document.querySelector("app-ticket-list"))?.store.filters()})');
await c.navigate('/tickets/SUP-1002');await new Promise(r=>setTimeout(r,500));
await c.click('.timeline details summary').catch(()=>{});
results.assignmentHistory=await c.evaluate('[...document.querySelectorAll(".timeline li")].filter(e=>e.textContent.includes("assignment")).map(e=>({text:e.textContent,metadata:e.querySelector("pre")?.textContent}))');
results.detailSelectedValues=await c.evaluate('({displayedStatus:document.querySelector("#detail-status").value,displayedAssignment:document.querySelector("#detail-assignee").value,store:window.ng?.getComponent(document.querySelector("app-ticket-detail"))?.ticket()})');
if(results.detailSelectedValues.store)results.detailSelectedValues.store={status:results.detailSelectedValues.store.status,assignedUserId:results.detailSelectedValues.store.assignedUserId};
await c.navigate('/tickets/new');
results.unlabelledFields=await c.evaluate('[...document.querySelectorAll("input,select,textarea")].filter(e=>!e.labels?.length&&!e.getAttribute("aria-label")&&!e.getAttribute("aria-labelledby")).map(e=>({tag:e.tagName,id:e.id}))');
results.contrast=await c.evaluate(`(()=>{
 const rgb=s=>{const a=s.match(/[\\d.]+/g)?.map(Number)||[255,255,255];return [a[0],a[1],a[2],a[3]??1]};
 const lum=v=>v.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
 const bg=el=>{let out=[255,255,255];const chain=[];for(let p=el;p;p=p.parentElement)chain.push(p);for(const p of chain.reverse()){const b=rgb(getComputedStyle(p).backgroundColor);out=out.map((v,i)=>b[i]*b[3]+v*(1-b[3]));}return out};
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const failures=[];let n;
 while(n=walker.nextNode()){if(!n.textContent.trim())continue;const e=n.parentElement;if(!e||['SCRIPT','STYLE','OPTION'].includes(e.tagName))continue;const s=getComputedStyle(e),r=e.getBoundingClientRect();if(!r.width||!r.height||r.right<=0||r.bottom<=0||s.visibility==='hidden'||s.display==='none')continue;const l1=lum(rgb(s.color)),l2=lum(bg(e));const ratio=(Math.max(l1,l2)+.05)/(Math.min(l1,l2)+.05);const large=parseFloat(s.fontSize)>=24||(parseFloat(s.fontSize)>=18.66&&Number(s.fontWeight)>=700);if(ratio<(large?3:4.5))failures.push({text:n.textContent.trim().slice(0,100),color:s.color,background:bg(e),ratio:Math.round(ratio*100)/100,fontSize:s.fontSize});}
 return failures;
})()`);
results.widths=[];
for(const width of [320,768,1440]){
 await c.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<800});
 await c.navigate('/dashboard');results.widths.push(await c.evaluate('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})'));
}
await c.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await c.navigate('/dashboard');
await c.evaluate('document.activeElement?.blur()');
for(let i=0;i<2;i++){await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});}
results.mobileFocus=await c.evaluate('({text:document.activeElement.textContent,tag:document.activeElement.tagName,rect:{left:document.activeElement.getBoundingClientRect().left,right:document.activeElement.getBoundingClientRect().right},menuOpen:!!document.querySelector(".mobile-open"),menuExpanded:document.querySelector(".mobile-menu").getAttribute("aria-expanded")})');
writeFileSync('docs/audit/accessibility-results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));c.close();
