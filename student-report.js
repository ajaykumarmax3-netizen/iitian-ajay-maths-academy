"use strict";
(()=>{
  const A=window.AcademyStudent,api=A?.api,E=window.AcademyReportEngine,deck=window.AcademyFlashcards,chapters=window.ACADEMY_CHAPTERS;
  const $=id=>document.getElementById(id),status=$("report-status"),paper=$("report-paper"),controls=$("report-controls"),login=$("report-login"),refresh=$("report-refresh"),print=$("report-print"),course=$("report-course"),period=$("report-period"),includeName=$("report-name");
  let generation=0,expected=null,records=null,loading=false,printing=false,selectedCourse=false;
  const MAX=5000,BATCH=500;
  const nf=new Intl.NumberFormat("en-IN"),fmt=new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  const num=n=>nf.format(n),date=d=>fmt.format(new Date(d+"T00:00:00Z")),percent=n=>n===null?"—":n+"%";
  const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!=null)n.textContent=String(t);if(cls)n.className=cls;return n;};
  const set=(id,t)=>$(id).textContent=String(t);
  const privateIds=["report-generated","report-subtitle","report-student","report-data-scope","report-sessions","report-accuracy","report-answers","report-completed","report-best","report-best-note","report-groups","report-dpp","report-chapters","report-strong","report-focus","report-recommendations","report-level","report-xp","report-streak","report-best-streak","report-badges","report-flashcards","report-earned-badges","report-recent"];
  function clear(){generation++;records=null;loading=false;printing=false;paper.hidden=true;controls.hidden=true;print.disabled=true;$("report-student").hidden=true;for(const id of privateIds)$(id).replaceChildren();}
  function message(text,kind="info"){status.textContent=text;status.dataset.kind=kind;status.hidden=!text;}
  function buttons({retry=false,signIn=false,busy=false}={}){refresh.hidden=!retry;login.hidden=!signIn;refresh.disabled=busy;print.disabled=!records||busy;}
  function td(row,text,cls){const n=el("td",text,cls);row.append(n);return n;}
  function table(id,rows,empty,columns,make){
    const frag=document.createDocumentFragment();if(!rows.length){const tr=el("tr");td(tr,empty).colSpan=columns;frag.append(tr);}else for(const row of rows){const tr=el("tr");make(tr,row);frag.append(tr);}$(id).replaceChildren(frag);
  }
  function list(id,rows,empty,formatter=x=>x){const frag=document.createDocumentFragment();for(const row of rows.length?rows:[null])frag.append(el("li",row===null?empty:formatter(row)));$(id).replaceChildren(frag);}
  function render(){
    if(!records)return;
    const r=E.compute({...records,course:course.value,period:period.value,chapters,deck});
    set("report-generated","Generated "+date(r.today)+" · IST");
    set("report-subtitle",r.courseLabel+" · "+(r.start?date(r.start)+" – "+date(r.today):"All available history through "+date(r.today)));
    $("report-student").hidden=!includeName.checked;
    set("report-student",includeName.checked?"Display name: "+records.name:"");
    set("report-data-scope",records.limited?"History is limited to the newest 5,000 saved sessions and 5,000 lesson records, plus up to 100 flashcard records. Figures use available records only.":"Selected time period applies to saved practice, test, DPP and mock scores. Chapter completion and achievements are current snapshots.");
    set("report-sessions",num(r.total.sessions));set("report-accuracy",percent(r.total.accuracy));set("report-answers",r.total.questions?num(r.total.correct)+" / "+num(r.total.questions)+" correct":"No saved scores");set("report-completed",r.completed+" / "+r.chapterCount);
    set("report-best",r.best?Math.round(100*r.best.score/r.best.total)+"%":"—");
    set("report-best-note",r.best?r.best.score+"/"+r.best.total+" · "+date(r.best.day):"No saved sessions");
    table("report-groups",r.groups,"No saved sessions.",4,(tr,g)=>{td(tr,g.label);td(tr,num(g.sessions));td(tr,g.questions?num(g.correct)+" / "+num(g.questions):"—");td(tr,percent(g.accuracy));});
    set("report-dpp",num(r.dppDays)+" distinct DPP dates in the selected results.");
    table("report-chapters",r.chapters,"No catalogued chapters.",5,(tr,c)=>{
      td(tr,c.topic);td(tr,c.completed?"Complete":"Not complete");td(tr,num(c.sessions));td(tr,c.questions?c.correct+"/"+c.questions+" ("+percent(c.accuracy)+")":"—");
      td(tr,c.category,c.category==="Strong"?"good":c.category==="Focus next"?"focus":null);
    });
    list("report-strong",r.strong.slice(0,5),"No chapter meets the Strong threshold yet.",c=>c.topic+" · "+percent(c.accuracy));
    list("report-focus",r.focus.slice(0,5),"No chapter meets the Focus next threshold in this period.",c=>c.topic+" · "+percent(c.accuracy));
    list("report-recommendations",r.recommendations,"Continue regular practice.");
    const a=r.achievements;
    set("report-level","L"+a.levelNumber+" · "+a.level);set("report-xp",num(a.xp)+" XP");set("report-streak",a.streak.current+" day"+(a.streak.current===1?"":"s"));set("report-best-streak","Best recorded: "+a.streak.best+" days");
    set("report-badges",a.earned+" / "+a.badgeTotal);set("report-flashcards",num(a.flashcards));set("report-earned-badges",a.badges.length?"Earned badges: "+a.badges.join(" · "):"No achievement badges earned yet.");
    table("report-recent",r.recent,"No saved sessions in this course and period.",4,(tr,s)=>{
      td(tr,date(s.day));td(tr,s.topic||"Mixed / unspecified");td(tr,s.type==="mock"?"Mock test":s.type==="dpp"?"DPP":s.type==="test"?"Timed test":s.type==="practice"?"Practice":"Unspecified");td(tr,s.score+"/"+s.total+" ("+Math.round(100*s.score/s.total)+"%)");
    });
    paper.hidden=false;controls.hidden=false;print.disabled=false;
  }
  const live=token=>token===generation;
  async function readPages(table,cols,id,ordering,token){
    const rows=[];
    for(let offset=0;offset<=MAX;offset+=BATCH){
      if(!live(token))return null;
      let q=api.from(table).select(cols).eq("user_id",id);
      for(const [key,ascending] of ordering)q=q.order(key,{ascending});
      const size=Math.min(BATCH,MAX+1-offset),r=await q.range(offset,offset+size-1);
      if(!live(token))return null;if(r.error||!Array.isArray(r.data))throw r.error||Error("Invalid response");
      rows.push(...r.data);if(r.data.length<size||rows.length>MAX)break;
    }
    return{rows:rows.slice(0,MAX),limited:rows.length>MAX};
  }
  async function verify(){
    const s=await api.auth.getSession();if(s.error)throw s.error;const id=s.data?.session?.user?.id;if(!id)return null;
    const r=await api.auth.getUser();if(r.error||r.data?.user?.id!==id)throw r.error||Error("Account not verified");return r.data.user;
  }
  async function load(){
    clear();const token=generation;loading=true;message("Checking your account and saved learning records…");buttons({retry:true,busy:true});
    if(!api||!E||!chapters||!Array.isArray(deck)){message("Connect to the internet and reload to create a report.","error");buttons({retry:true,signIn:true});loading=false;return;}
    try{
      const user=await verify();if(!live(token))return;expected=user?.id||null;
      if(!user){message("Sign in to create a report from your own saved activity. Guest sessions are not included.");buttons({retry:true,signIn:true});loading=false;return;}
      const [p,a,l,f]=await Promise.all([
        api.from("student_profiles").select("user_id,display_name,course").eq("user_id",user.id).maybeSingle(),
        readPages("student_quiz_attempts","id,user_id,course,topic,attempt_mode,score,total,created_at",user.id,[["created_at",false],["id",false]],token),
        readPages("student_lessons","user_id,course,topic,completed_at",user.id,[["course",true],["topic",true]],token),
        api.from("academy_flashcard_progress").select("student_id,card_id,rating,interval_days,last_reviewed_on,due_on,review_count").eq("student_id",user.id).limit(100)
      ]);
      if(!live(token))return;if(!a||!l||p.error||f.error||!Array.isArray(f.data))throw p.error||f.error||Error("Invalid data response");
      const recheck=await verify();if(!live(token))return;if(recheck?.id!==user.id){clear();expected=null;message("Account changed. Refresh the report.");buttons({retry:true,signIn:!recheck});return;}
      const profile=p.data?.user_id===user.id?p.data:null;
      const preferred=profile&&Object.hasOwn(E.labels,profile.course)?profile.course:A.courseOf(user);if(!selectedCourse){course.value=Object.hasOwn(E.labels,preferred)?preferred:"class11";selectedCourse=true;}
      const name=String(profile?.display_name||A.nameOf(user)||"Student").trim().slice(0,60)||"Student";
      records={owner:user.id,name,attempts:a.rows,lessons:l.rows,flashcards:f.data,limited:a.limited||l.limited||f.data.length>=100};
      render();message(records.limited?"Report ready · based on the available history.":"Your report is ready. Choose a course and results period, then download or print.");buttons({retry:true});
    }catch(err){if(live(token)){clear();message("Could not load your private learning records. Check your connection and select Refresh report. If the issue remains, contact the academy.","error");buttons({retry:true,signIn:!expected});}}
    finally{if(live(token))loading=false;}
  }
  async function exportReport(){
    if(!records||printing||loading)return;
    const token=generation,owner=records.owner;printing=true;print.disabled=true;
    try{
      const user=await verify();if(!live(token))return;
      if(user?.id!==owner){clear();expected=null;message("Account changed. Refresh the report before printing.","error");buttons({retry:true,signIn:!user});return;}
      render();print.disabled=true;
      // The browser's native print dialog creates the PDF locally; no external or server export.
      window.print();
    }catch(err){if(live(token)){message("Could not verify your account or open print preview. Refresh and try again.","error");}}
    finally{if(live(token)){printing=false;print.disabled=!records;}}
  }
  refresh.addEventListener("click",()=>{if(!loading&&!printing)load();});course.addEventListener("change",()=>{selectedCourse=true;render();});period.addEventListener("change",render);includeName.addEventListener("change",render);print.addEventListener("click",exportReport);
  if(api)api.auth.onAuthStateChange((event,session)=>{
    if(event==="INITIAL_SESSION")return;
    const id=session?.user?.id||null;
    if(event==="SIGNED_OUT"){clear();expected=null;selectedCourse=false;includeName.checked=false;period.value="30";message("Signed out. Sign in to create your report.");buttons({retry:true,signIn:true});return;}
    if(id&&id!==expected){clear();expected=id;selectedCourse=false;includeName.checked=false;period.value="30";message("Checking your new account…");buttons({retry:true,busy:true});const token=generation;setTimeout(()=>{if(live(token))load();},0);}
  });
  window.addEventListener("pagehide",clear);window.addEventListener("pageshow",event=>{if(event.persisted)load();});
  load();
})();
