"use strict";
(() => {
  const pct=(score,total)=>total?Math.round(100*score/total):null;
  const modeOf=r=>["practice","test"].includes(r.attempt_mode)?r.attempt_mode:"unknown";
  const validRow=r=>Number.isInteger(r.score)&&Number.isInteger(r.total)&&r.total>0&&r.total<=100&&r.score>=0&&r.score<=r.total&&Number.isFinite(Date.parse(r.created_at));
  const stats=rows=>{
    const correct=rows.reduce((n,r)=>n+r.score,0),total=rows.reduce((n,r)=>n+r.total,0);
    return {count:rows.length,correct,total,score:pct(correct,total),practice:rows.filter(r=>modeOf(r)==="practice").length,test:rows.filter(r=>modeOf(r)==="test").length};
  };
  const chapterStats=(rows,names)=>names.map(topic=>{
    const s=stats(rows.filter(r=>r.topic===topic));
    const rating=s.count===0?"Not attempted":s.count<2||s.total<10?"More practice needed":s.correct/s.total>=.8?"Doing well":s.correct/s.total<.6?"Practise next":"Keep practising";
    return {topic,...s,rating};
  });
  const filterRows=(rows,mode,period,now=Date.now())=>rows.filter(r=>validRow(r)&&(mode==="all"||modeOf(r)===mode)&&(period==="all"||Date.parse(r.created_at)>=now-Number(period)*86400000));
  if(typeof module==="object"&&module.exports){module.exports={pct,stats,chapterStats,filterRows,modeOf,validRow};return;}
  const A=window.AcademyStudent,api=A?.api,chapters=window.ACADEMY_CHAPTERS;
  const $=s=>document.querySelector(s),el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e;};
  const content=$("#perf-content"), status=$("#perf-status"),course=$("#perf-course"),mode=$("#perf-mode"),period=$("#perf-period"),refresh=$("#perf-refresh");
  let user=null,rows=[],filtered=[],page=0,serial=0,limited=false,legacy=false,loading=false,ended=false;
  const PAGE=10,MAX=5000,BATCH=500,fmt=new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"});
  const date=r=>fmt.format(new Date(r.created_at));
  const label=r=>modeOf(r)==="test"?"Timed test":modeOf(r)==="practice"?"Practice":"Not recorded";
  const part=n=>n===null?"—":n+"%";
  const statusMsg=(t,k="info")=>{status.textContent=t;status.dataset.kind=k;status.hidden=!t;};
  const chapterLink=(topic,txt)=>{const a=el("a",txt||topic);a.href="practice.html?level="+encodeURIComponent(course.value)+"&topic="+encodeURIComponent(topic);return a;};
  const bar=n=>{const b=el("div",null,"perf-bar"),fill=el("span");fill.style.width=n+"%";b.append(fill);b.setAttribute("aria-hidden","true");return b;};
  const td=(tr,value)=>{const cell=el("td");if(typeof value==="object")cell.append(value);else cell.textContent=String(value);tr.append(cell);return cell;};
  function clearPrivate(){
    rows=[];filtered=[];page=0;content.hidden=true;
    for(const id of ["perf-sessions","perf-split","perf-accuracy","perf-points","perf-best","perf-best-detail","perf-chapters","perf-strong","perf-review","perf-trend","perf-chapter-rows","perf-history","perf-page","perf-scope"])$("#"+id).replaceChildren();
  }
  function invalidate(){ended=true;++serial;user=null;clearPrivate();location.replace("login.html");}
  function showHistory(){
    const body=$("#perf-history");body.replaceChildren();
    const last=Math.max(0,Math.ceil(filtered.length/PAGE)-1);page=Math.min(Math.max(0,page),last);
    const slice=filtered.slice(page*PAGE,(page+1)*PAGE);
    if(!slice.length){const tr=el("tr");td(tr,"No saved sessions for these filters.").colSpan=5;body.append(tr);}
    for(const r of slice){
      const tr=el("tr"),t=Number.isInteger(r.duration_seconds)&&r.duration_seconds>=0?Math.floor(r.duration_seconds/60)+"m "+r.duration_seconds%60+"s":"—";
      td(tr,date(r));td(tr,r.topic||"Mixed / unspecified");td(tr,label(r));td(tr,r.score+" / "+r.total+" ("+part(pct(r.score,r.total))+")");td(tr,t);body.append(tr);
    }
    $("#perf-page").textContent=filtered.length?((page*PAGE+1)+"–"+Math.min((page+1)*PAGE,filtered.length)+" of "+filtered.length):"0 sessions";
    $("#perf-prev").disabled=page===0;$("#perf-next").disabled=page>=last;
  }
  function recList(id,items,message){
    const target=$("#"+id);target.replaceChildren();
    if(!items.length){target.append(el("p",message,"perf-muted"));return;}
    for(const x of items.slice(0,3)){const row=el("div",null,"perf-item");row.append(chapterLink(x.topic),el("strong",part(x.score)));target.append(row);}
  }
  function render(){
    if(loading||!user||ended)return;
    filtered=filterRows(rows,mode.value,period.value);page=0;
    const names=chapters[course.value].map(c=>c[0]),cs=chapterStats(filtered,names),s=stats(filtered),best=filtered.reduce((b,r)=>!b||r.score*b.total>b.score*r.total?r:b,null);
    $("#perf-sessions").textContent=s.count;
    const unknown=s.count-s.practice-s.test;
    $("#perf-split").textContent=s.practice+" practice · "+s.test+" tests"+(unknown?" · "+unknown+" unspecified":"");
    $("#perf-accuracy").textContent=part(s.score);
    $("#perf-points").textContent=s.total?s.correct+" correct / "+s.total+" total":"No scored sessions yet";
    $("#perf-best").textContent=best?part(pct(best.score,best.total)):"—";
    $("#perf-best-detail").textContent=best?(best.topic||"Mixed / unspecified")+" · "+date(best):"No saved sessions yet";
    $("#perf-chapters").textContent=cs.filter(c=>c.count).length+" / "+names.length;
    $("#perf-start").href="practice.html?level="+encodeURIComponent(course.value);
    const scope=[s.count+" saved session"+(s.count===1?"":"s")+" matching your filters."];
    if(limited)scope.push("Showing only the newest "+MAX.toLocaleString("en-IN")+" sessions for this course; older results are excluded.");
    if(legacy)scope.push("Older database format: chapter, mode and time may be unavailable.");
    $("#perf-scope").textContent=scope.join(" ");
    const strong=cs.filter(c=>c.rating==="Doing well").sort((a,b)=>b.correct/b.total-a.correct/a.total);
    const review=cs.filter(c=>c.rating==="Practise next").sort((a,b)=>a.correct/a.total-b.correct/b.total);
    recList("perf-strong",strong,"No chapter meets the suggestion criteria yet.");
    recList("perf-review",review,"No chapter currently meets the review criteria. Keep practising!");
    const trend=$("#perf-trend");trend.replaceChildren();
    if(!filtered.length)trend.append(el("p","Complete and save a practice session or timed test to see your trend.","empty-state"));
    else{const list=el("div",null,"perf-trend");for(const r of filtered.slice(0,12).reverse()){const score=pct(r.score,r.total),row=el("div",null,"perf-trend-row "+modeOf(r));row.append(el("span",date(r)+" · "+label(r)),bar(score),el("strong",part(score)));row.title=(r.topic||"Mixed / unspecified")+" — "+r.score+"/"+r.total;list.append(row);}trend.append(list);}
    const tbody=$("#perf-chapter-rows");tbody.replaceChildren();
    for(const c of cs){
      const tr=el("tr");td(tr,c.topic);td(tr,c.count);td(tr,c.count?c.correct+" / "+c.total:"—");
      const score=el("div",null,"perf-score");score.append(el("span",part(c.score)));if(c.score!==null)score.append(bar(c.score));td(tr,score);
      const action=el("div");action.append(el("span",c.rating,"perf-tag "+(c.rating==="Doing well"?"good":c.rating==="Practise next"?"review":"")),el("br"),chapterLink(c.topic,"Practise →"));td(tr,action);tbody.append(tr);
    }
    const residual=stats(filtered.filter(r=>!names.includes(r.topic)));
    if(residual.count){const tr=el("tr");td(tr,"Mixed / unspecified");td(tr,residual.count);td(tr,residual.correct+" / "+residual.total);td(tr,part(residual.score));td(tr,"Not chapter-specific");tbody.append(tr);}
    showHistory();
  }
  async function fetchRows(id,c,token,old=false){
    const cols=old?"id,course,score,total,created_at":"id,course,topic,attempt_mode,score,total,created_at,duration_seconds";
    const data=[];
    for(let offset=0;offset<=MAX;offset+=BATCH){
      if(token!==serial||ended)return null;
      const size=Math.min(BATCH,MAX+1-offset);
      const r=await api.from("student_quiz_attempts").select(cols).eq("user_id",id).eq("course",c).order("created_at",{ascending:false}).order("id",{ascending:false}).range(offset,offset+size-1);
      if(token!==serial||ended)return null;
      if(r.error){if(!old&&["42703","PGRST204"].includes(r.error.code))return fetchRows(id,c,token,true);throw r.error;}
      const batch=r.data||[];data.push(...batch);if(batch.length<size)break;
      if(data.length>MAX)break;
    }
    return {rows:data.slice(0,MAX).filter(validRow),limited:data.length>MAX,legacy:old};
  }
  async function load(){
    if(!user||ended)return;
    const token=++serial,id=user.id,c=course.value;
    loading=true;clearPrivate();statusMsg("Loading your saved "+A.courseNames[c]+" results…");
    try{
      const result=await fetchRows(id,c,token);
      if(!result||token!==serial||ended||user?.id!==id)return;
      const verified=await A.verifiedUser();
      if(token!==serial||ended)return;
      if(verified?.id!==id){invalidate();return;}
      ({rows,limited,legacy}=result);loading=false;content.hidden=false;statusMsg("");render();
    }catch(e){if(token!==serial||ended)return;loading=false;clearPrivate();statusMsg("Could not load your performance. Refresh this page to try again.","error");}
  }
  course.addEventListener("change",load);mode.addEventListener("change",render);period.addEventListener("change",render);refresh.addEventListener("click",load);
  $("#perf-prev").addEventListener("click",()=>{page--;showHistory()});$("#perf-next").addEventListener("click",()=>{page++;showHistory()});
  if(!api||!chapters){statusMsg("Student service could not load. Refresh the page to retry.","error");return;}
  api.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||(user&&session?.user?.id&&session.user.id!==user.id))invalidate();});
  (async()=>{try{
    const u=await A.verifiedUser();if(ended)return;if(!u){invalidate();return;}user=u;
    const r=await api.from("student_profiles").select("course").eq("user_id",u.id).maybeSingle();
    if(ended||user?.id!==u.id)return;
    if(r.error)throw r.error;
    const c=r.data?.course||A.courseOf(u);course.value=Object.hasOwn(chapters,c)?c:"class11";await load();
  }catch(e){if(!ended){clearPrivate();statusMsg("Student performance could not load. Refresh this page to try again.","error");}}})();
})();
