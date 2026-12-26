"use strict";
(() => {
 const A=window.AcademyStudent,api=A?.api,$=s=>document.querySelector(s),panel=$("#an-panel"),status=$("#an-status"),gate=$("#an-gate"),refresh=$("#an-refresh");
 let token=0,owner=null;
 const labels={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics",unassigned:"No course profile yet"};
 const number=n=>Number.isFinite(Number(n))&&n!==null&&n!==undefined?Math.max(0,Number(n)):0;
 const fmt=n=>new Intl.NumberFormat("en-IN",{maximumFractionDigits:1}).format(number(n));
 const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==null&&text!==undefined)e.textContent=String(text);if(cls)e.className=cls;return e};
 const msg=(text,error=false)=>{status.textContent=text;status.classList.toggle("an-error",error);status.hidden=!text;};
 function clear(){
   panel.hidden=true;
   ["#an-metrics","#an-signups","#an-activity","#an-courses","#an-content"].forEach(s=>$(s).replaceChildren());$("#an-asof").textContent="";
 }
 function metric(label,value,hint){
   const card=make("article",null,"an-metric");card.append(make("h3",label),make("strong",value),make("p",hint));return card;
 }
 function dayLabel(day){
   const date=new Date(day+"T00:00:00Z");
   return Number.isNaN(date.getTime())?String(day):new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",timeZone:"UTC"}).format(date);
 }
 function trend(target,days,series){
   target.replaceChildren();
   const totals=days.map(d=>series.reduce((sum,[key])=>sum+number(d[key]),0)),max=Math.max(1,...totals);
   if(!totals.some(x=>x>0))target.append(make("p","No recorded activity in this period.","an-empty"));
   days.forEach((day,i)=>{
     const row=make("div",null,"an-trend-row");
     const label=dayLabel(day.day),track=make("div",null,"an-track");
     track.setAttribute("role","img");
     track.setAttribute("aria-label",label+": "+series.map(([key,_,name])=>name+" "+fmt(day[key])).join(", "));
     series.forEach(([key,cls,name])=>{
       const bar=make("span",null,"an-bar "+cls);
       bar.style.width=String(number(day[key])/max*100)+"%";bar.title=name+": "+fmt(day[key]);track.append(bar);
     });
     row.append(make("span",label),track,make("strong",fmt(totals[i])));target.append(row);
   });
 }
 function content(label,value){const box=make("div",null,"an-content-item");box.append(make("strong",fmt(value)),make("span",label));return box;}
 function render(s){
   if(!s||typeof s!=="object"||!s.accounts||!s.activity||!s.attempts||!s.questions||!s.materials||!Array.isArray(s.courses)||!Array.isArray(s.daily))throw Error("Unexpected analytics response.");
   const ac=s.accounts,at=s.attempts,active=s.activity,q=s.questions,m=s.materials;
   const dt=new Date(s.as_of);
   $("#an-asof").textContent="Updated "+(Number.isNaN(dt.getTime())?"just now":new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(dt)+" IST");
   const average=at.avg_score===null||at.avg_score===undefined?"—":fmt(at.avg_score)+"%";
   $("#an-metrics").replaceChildren(
     metric("Registered accounts",fmt(ac.registered),fmt(ac.new_7d)+" registered in the last 7 days"),
     metric("Verified accounts",fmt(ac.verified),fmt(ac.pending)+" awaiting email confirmation"),
     metric("Active learners",fmt(active.active_7d),fmt(active.active_30d)+" in last 30 days"),
     metric("Chapter completions",fmt(s.completed_chapters),"Across all recorded courses"),
     metric("Saved attempts",fmt(at.attempts_total),fmt(at.practice_total)+" practice · "+fmt(at.test_total)+" tests"),
     metric("Average attempt score",average,average==="—"?"Needs attempts from 5 distinct learners":"Mean percentage across saved attempts")
   );
   trend($("#an-signups"),s.daily,[["signups","an-signup","New accounts"]]);
   trend($("#an-activity"),s.daily,[["chapters","an-chapters","Chapter completions"],["practice","an-practice","Practice attempts"],["tests","an-tests","Test attempts"]]);
   const tbody=$("#an-courses");tbody.replaceChildren();
   s.courses.forEach(c=>{const tr=make("tr"),th=make("th",labels[c.course]||"Other");th.scope="row";tr.append(th,...[c.registered,c.completed_chapters,c.practice,c.tests].map(x=>make("td",fmt(x))));tbody.append(tr)});
   $("#an-content").replaceChildren(
     content("Published MCQs",q.questions_published),content("Draft MCQs",q.questions_draft),
     content("Published study materials",m.materials_published),content("Draft study materials",m.materials_draft),
     content("Published video resources",m.videos_published),content("Published PDF resources",m.pdf_materials_published)
   );
 }
 async function load(){
   const request=++token;refresh.disabled=true;clear();gate.hidden=true;msg("Checking administrator access and loading analytics…");
   try{
     if(!api||!A)throw Error("Student service could not load. Refresh to try again.");
     const user=await A.verifiedUser();
     if(request!==token)return;
     if(!user){gate.hidden=false;msg("Sign in with your authorized administrator account.",true);return;}
     owner=user.id;
     const member=await api.from("academy_admins").select("user_id").eq("user_id",user.id).maybeSingle();
     if(request!==token)return;
     if(member.error)throw member.error;
     if(!member.data){gate.hidden=false;msg("Administrator access required.",true);return;}
     const r=await api.rpc("academy_admin_analytics");
     if(request!==token)return;
     if(r.error){
       if(["PGRST202","42883"].includes(r.error.code)){msg("Analytics database setup is not ready. Run admin-analytics-setup.sql in the academy Supabase project, then refresh.",true);return;}
       if(r.error.code==="42501"){gate.hidden=false;msg("Administrator access required by the database.",true);return;}
       throw r.error;
     }
     const current=await A.verifiedUser();if(request!==token)return;
     if(current?.id!==owner){gate.hidden=false;msg("Account changed or signed out. Sign in again.",true);return;}
     render(r.data);panel.hidden=false;msg("");
   }catch(e){if(request===token){clear();msg("Analytics could not load. "+(e.message||"Refresh and try again."),true);gate.hidden=false}}
   finally{if(request===token)refresh.disabled=false;}
 }
 refresh.addEventListener("click",load);
 if(api)api.auth.onAuthStateChange((event,session)=>{
   if(event==="SIGNED_OUT"||(owner&&session?.user?.id&&session.user.id!==owner)){
     ++token;owner=null;clear();gate.hidden=false;refresh.disabled=false;msg("Account changed or signed out. Sign in again.",true);
   }
 });
 load();
})();
