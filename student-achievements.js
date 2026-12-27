"use strict";
(()=>{
  const A=window.AcademyStudent,api=A?.api,E=window.AcademyAchievementEngine,deck=window.AcademyFlashcards,chapters=window.ACADEMY_CHAPTERS;
  const $=id=>document.getElementById(id),content=$("ach-content"),status=$("ach-status"),refresh=$("ach-refresh"),login=$("ach-login"),course=$("ach-course"),filter=$("ach-badge-filter");
  const num=n=>E.number.format(n),dayFormat=new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  const dateText=d=>dayFormat.format(new Date(d+"T00:00:00Z"));
  const dayNames=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  let generation=0,expected=null,report=null,loading=false,hasSelectedCourse=false;
  const MAX=5000,BATCH=500;
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n;};
  function msg(text,kind="info"){status.textContent=text;status.dataset.kind=kind;status.hidden=!text;}
  function clear(){
    generation++;report=null;loading=false;content.hidden=true;
    for(const id of ["ach-level","ach-xp","ach-level-next","ach-level-progress","ach-streak","ach-best","ach-earned","ach-strong","ach-week-range","ach-week","ach-goals","ach-badges","ach-mastery","ach-parts","ach-scope"])$(id).replaceChildren();
  }
  function controls({retry=false,signIn=false,busy=false}={}){
    login.hidden=!signIn;refresh.hidden=!retry;refresh.disabled=busy;
  }
  function progress(value,max,label){
    const b=el("div",null,"ach-progress"),fill=el("span");const p=Math.max(0,Math.min(100,Math.floor(100*value/max)));
    b.setAttribute("role","progressbar");b.setAttribute("aria-label",label);b.setAttribute("aria-valuemin","0");b.setAttribute("aria-valuemax","100");b.setAttribute("aria-valuenow",String(p));fill.style.width=p+"%";b.append(fill);return b;
  }
  const link=(href,text)=>{const a=el("a",text);a.href=href;return a;};
  function row(name,value){const r=el("div",null,"ach-row");r.append(typeof name==="string"?el("strong",name):name,el("span",value,"ach-count"));return r;}
  function renderBadges(){
    if(!report)return;const frag=document.createDocumentFragment();
    const list=report.badges.filter(b=>filter.value==="all"||(filter.value==="earned"?b.earned:!b.earned));
    if(!list.length)frag.append(el("p",filter.value==="earned"?"No badges earned yet. Complete a chapter or save a practice session to start.":"All milestones in this list are earned.","ach-empty"));
    for(const b of list){
      const card=el("article",null,"ach-badge"+(b.earned?" earned":""));const top=el("div",null,"ach-badge-header"),symbol=el("span",b.symbol,"ach-symbol"),text=el("div");symbol.setAttribute("aria-hidden","true");text.append(el("h3",b.name),el("span",b.earned?"Earned":"In progress","ach-tag"+(b.earned?" good":"")));top.append(symbol,text);card.append(top,el("p",b.description),progress(b.value,b.target,b.name),el("span",num(Math.min(b.value,b.target))+" / "+num(b.target),"ach-count"));if(!b.earned)card.append(link(b.href,"Keep learning →"));frag.append(card);
    }
    $("ach-badges").replaceChildren(frag);
  }
  function renderMastery(){
    if(!report)return;const frag=document.createDocumentFragment();
    for(const item of report.mastery.filter(c=>c.course===course.value)){
      const ch=el("article",null,"ach-chapter"),top=el("div",null,"ach-row"),tag=el("span",item.status,"ach-tag"+(item.strong?" good":item.status==="Focus next"?" focus":""));
      top.append(link("practice.html?level="+encodeURIComponent(item.course)+"&topic="+encodeURIComponent(item.topic),item.topic),tag);ch.append(top,el("small",item.sessions?num(item.sessions)+" saved sessions · "+num(item.correct)+"/"+num(item.total)+" correct · "+item.accuracy+"% accuracy":item.completed?"Marked complete · no saved chapter practice yet":"No chapter-specific practice saved yet"));
      if(item.sessions)ch.append(progress(item.accuracy,100,item.topic+" practice accuracy"));frag.append(ch);
    }
    $("ach-mastery").replaceChildren(frag);
  }
  function render(scope){
    const r=report,l=r.level;
    $("ach-level").textContent="Level "+l.number+" · "+l.name;$("ach-xp").textContent=num(r.xp)+" XP";
    $("ach-level-next").textContent=l.next?num(l.remaining)+" XP to "+l.next:"Highest level reached · keep learning at your pace.";
    $("ach-level-progress").replaceChildren(progress(l.pct,100,"Progress toward next level"));
    $("ach-streak").textContent=r.streak.current+" day"+(r.streak.current===1?"":"s");$("ach-best").textContent="Best recorded: "+r.streak.best+" day"+(r.streak.best===1?"":"s");
    $("ach-earned").textContent=r.badges.filter(b=>b.earned).length+" / "+r.badges.length;$("ach-strong").textContent=num(r.strong);
    $("ach-week-range").textContent=dateText(r.start)+" – "+dateText(r.end);
    const week=document.createDocumentFragment();r.week.forEach((d,i)=>{
      const day=el("div",null,"ach-day"+(d.done?" done":"")+(d.today?" today":"")+(d.future?" future":""));
      day.setAttribute("aria-label",dayNames[i]+", "+dateText(d.date)+(d.today?", today":"")+(d.done?", study recorded":d.future?", upcoming":", no study recorded"));
      day.append(el("span",dayNames[i]),el("strong",Number(d.date.slice(8))),el("span",d.done?"✓":d.future?"·":"—","ach-day-mark"));week.append(day);
    });$("ach-week").replaceChildren(week);
    const goals=document.createDocumentFragment();
    for(const g of r.goals){const box=el("div",null,"ach-goal");box.append(row(link(g.href,g.name),num(g.value)+" / "+g.target),progress(g.value,g.target,g.name),el("small",g.value>=g.target?"Goal reached":"Goal in progress","ach-muted"));goals.append(box);}
    $("ach-goals").replaceChildren(goals);
    const parts=document.createDocumentFragment();for(const p of r.parts){const box=el("div",null,"ach-part");box.append(row(p.name,num(p.points)+" XP"),el("small",p.rule));parts.append(box);}
    $("ach-parts").replaceChildren(parts);$("ach-scope").textContent=scope;
    renderBadges();renderMastery();content.hidden=false;
  }
  const current=token=>token===generation;
  async function pageRows(table,cols,owner,ordering,token){
    const rows=[];
    for(let offset=0;offset<=MAX;offset+=BATCH){
      if(!current(token))return null;
      const size=Math.min(BATCH,MAX+1-offset);
      let q=api.from(table).select(cols).eq("user_id",owner);
      for(const [column,ascending] of ordering)q=q.order(column,{ascending});
      const r=await q.range(offset,offset+size-1);
      if(!current(token))return null;if(r.error)throw r.error;if(!Array.isArray(r.data))throw Error("Invalid data response");
      rows.push(...r.data);if(r.data.length<size||rows.length>MAX)break;
    }
    return {rows:rows.slice(0,MAX),limited:rows.length>MAX};
  }
  async function verified(){
    const s=await api.auth.getSession();if(s.error)throw s.error;
    const id=s.data?.session?.user?.id;if(!id)return null;
    const u=await api.auth.getUser();if(u.error||u.data?.user?.id!==id)throw u.error||Error("Account verification failed");
    return u.data.user;
  }
  async function load(){
    clear();const token=generation;loading=true;msg("Checking your account and saved learning activity…");controls({retry:true,busy:true});
    if(!api||!E||!Array.isArray(deck)||!chapters){msg("Unable to load achievements. Connect to the internet and reload this page.","error");controls({retry:true,signIn:true});loading=false;return;}
    try{
      const u=await verified();if(!current(token))return;expected=u?.id||null;
      if(!u){msg("Sign in to see your own achievements. Guest sessions do not create achievement progress.");controls({signIn:true,retry:true});loading=false;return;}
      const [attempts,lessons,flash]=await Promise.all([
        pageRows("student_quiz_attempts","id,user_id,course,topic,attempt_mode,score,total,created_at",u.id,[["created_at",false],["id",false]],token),
        pageRows("student_lessons","user_id,course,topic,completed_at",u.id,[["course",true],["topic",true]],token),
        api.from("academy_flashcard_progress").select("student_id,card_id,rating,interval_days,last_reviewed_on,due_on,review_count").eq("student_id",u.id).limit(100)
      ]);
      if(!current(token))return;if(!attempts||!lessons||flash.error||!Array.isArray(flash.data))throw flash.error||Error("Invalid data response");
      const verifiedAgain=await verified();if(!current(token))return;
      if(!verifiedAgain||verifiedAgain.id!==u.id){clear();expected=null;msg("Your account changed. Reload achievements in the current account.");controls({retry:true,signIn:!verifiedAgain});return;}
      if(!hasSelectedCourse){course.value=A.courseOf(u);hasSelectedCourse=true;}
      const result=E.compute({attempts:attempts.rows,lessons:lessons.rows,flashcards:flash.data,chapters,deck,owner:u.id});
      const limited=attempts.limited||lessons.limited||flash.data.length>=100;
      report=result;
      render("Includes "+num(result.sessions)+" valid saved sessions, "+num(result.completed)+" completed chapters and "+num(result.flashcards)+" distinct reviewed flashcards across courses."+(limited?" History is limited to 5,000 records per activity table and 100 flashcard rows; older records may be excluded. Totals and milestones are based on loaded records.":""));
      msg(limited?"Showing achievements from the available history.":"Personal achievements are up to date.", "info");controls({retry:true});
    }catch(err){if(current(token)){clear();msg("Could not load your private learning records. Reconnect and select Refresh activity. If the problem persists, contact the academy.","error");controls({retry:true,signIn:!expected});}}
    finally{if(current(token))loading=false;}
  }
  refresh.addEventListener("click",()=>{if(!loading)load();});course.addEventListener("change",()=>{hasSelectedCourse=true;renderMastery();});filter.addEventListener("change",renderBadges);
  if(api)api.auth.onAuthStateChange((event,session)=>{
    if(event==="INITIAL_SESSION")return;
    const id=session?.user?.id||null;
    if(event==="SIGNED_OUT"){clear();expected=null;hasSelectedCourse=false;filter.value="all";msg("Signed out. Sign in to see your achievements.");controls({retry:true,signIn:true});return;}
    if(id&&id!==expected){clear();expected=id;hasSelectedCourse=false;filter.value="all";msg("Checking your new account…");controls({retry:true,busy:true});const token=generation;setTimeout(()=>{if(current(token))load();},0);}
  });
  window.addEventListener("pagehide",()=>clear());window.addEventListener("pageshow",event=>{if(event.persisted)load();});
  load();
})();
