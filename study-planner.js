"use strict";
(() => {
  const DAY_MS=86400000,IST_MS=19800000,MAX_DAYS=180,MINUTES=[30,60,90,120,180,240,300,360],TABLE="student_study_plans";
  const TARGETS={class11:["School exam","Class 11 revision"],class12:["Board exam","School exam","Class 12 revision"],jee:["JEE Main","JEE Advanced","JEE revision"]};
  const dayIndex=(now=Date.now())=>Math.floor((now+IST_MS)/DAY_MS);
  const dateKey=day=>new Date(day*DAY_MS).toISOString().slice(0,10);
  function parseDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return NaN;const t=Date.parse(s+"T00:00:00Z"),d=Math.floor(t/DAY_MS);return Number.isFinite(d)&&dateKey(d)===s?d:NaN;}
  function chapterInsights(names,lessons,results){
    const done=new Set(lessons.filter(x=>names.includes(x.topic)).map(x=>x.topic)),scores=new Map();
    for(const r of results){
      if(!names.includes(r.topic)||!Number.isInteger(r.score)||!Number.isInteger(r.total)||r.total<1||r.total>100||r.score<0||r.score>r.total)continue;
      const t=scores.get(r.topic)||{score:0,total:0};t.score+=r.score;t.total+=r.total;scores.set(r.topic,t);
    }
    const weak=new Set([...scores].filter(([,t])=>t.total>=5&&t.score/t.total<.6).map(([k])=>k));
    return {done,weak};
  }
  function buildPlan({course,target,start,exam,minutes,focus=[]},names,done=new Set(),weak=new Set()){
    if(!TARGETS[course]?.includes(target)||!Number.isInteger(start)||!Number.isInteger(exam)||exam-start<1||exam-start>MAX_DAYS||!MINUTES.includes(minutes)||!names.length)throw Error("Choose a valid course, study time and target date.");
    const manual=new Set(focus.filter(x=>names.includes(x)));
    const priority=t=>manual.has(t)?0:weak.has(t)?1:!done.has(t)?2:3;
    const order=[...names].sort((a,b)=>priority(a)-priority(b)||names.indexOf(a)-names.indexOf(b));
    const extra=order.filter(t=>manual.has(t)||weak.has(t)),revisionOrder=extra.length?[...extra,...order]:order;
    const days=[];let first=0,rotation=0;
    for(let i=0;i<exam-start;i++){
      // A fixed daily time budget; use short study blocks and a weekly mock when time permits.
      const tasks=[],dpp=minutes<60?10:minutes<120?15:20;
      let budget=minutes;
      const add=(kind,mins,topic=null)=>{tasks.push({kind,minutes:mins,topic});budget-=mins;};
      add("dpp",dpp);
      if((i+1)%7===0&&budget>=70)add("mock",50);
      const blocks=Math.ceil(budget/60),split=Math.floor(budget/blocks),rem=budget%blocks,used=new Set();
      for(let j=0;j<blocks;j++){
        let topic,kind;
        if(first<order.length){topic=order[first++];kind=done.has(topic)?"review":"study";}
        else{
          topic=revisionOrder[rotation++%revisionOrder.length];kind="review";
          for(let k=0;used.has(topic)&&k<revisionOrder.length-1;k++)topic=revisionOrder[rotation++%revisionOrder.length];
        }
        used.add(topic);add(kind,split+(j<rem?1:0),topic);
      }
      days.push(tasks);
    }
    return {schema:1,course,target,start,exam,minutes,focus:[...manual],days,done:[]};
  }
  const taskId=(day,idx)=>day+"-"+idx;
  function validatePlan(p,c,names){
    if(!p||p.schema!==1||p.course!==c||!TARGETS[c]?.includes(p.target)||!Number.isInteger(p.start)||!Number.isInteger(p.exam)||p.start<0||p.exam>100000||p.exam-p.start<1||p.exam-p.start>MAX_DAYS||!MINUTES.includes(p.minutes)||!Array.isArray(p.focus)||p.focus.some(x=>!names.includes(x))||!Array.isArray(p.days)||p.days.length!==p.exam-p.start||!Array.isArray(p.done))return false;
    const ids=new Set();
    for(let i=0;i<p.days.length;i++){
      const tasks=p.days[i];if(!Array.isArray(tasks)||!tasks.length||tasks.length>10)return false;
      let sum=0;
      for(let j=0;j<tasks.length;j++){
        const t=tasks[j];if(!t||!["dpp","mock","study","review"].includes(t.kind)||!Number.isInteger(t.minutes)||t.minutes<1||t.minutes>p.minutes)return false;
        if(["study","review"].includes(t.kind)?!names.includes(t.topic):t.topic!==null)return false;
        sum+=t.minutes;ids.add(taskId(i,j));
      }if(sum!==p.minutes)return false;
    }
    return p.done.every(id=>typeof id==="string"&&ids.has(id))&&new Set(p.done).size===p.done.length;
  }
  function metrics(p,names,today){
    const taskCount=p.days.reduce((sum,t)=>sum+t.length,0),covered=new Set(p.days.flat().map(t=>t.topic).filter(t=>names.includes(t))),done=new Set(p.done);
    const missed=p.days.slice(0,Math.max(0,Math.min(p.days.length,today-p.start))).reduce((n,ts,i)=>n+ts.filter((_,j)=>!done.has(taskId(i,j))).length,0);
    return {taskCount,complete:done.size,coverage:covered.size,missing:names.filter(n=>!covered.has(n)),percent:Math.round(done.size/taskCount*100),remaining:Math.max(0,p.exam-Math.max(today,p.start)),missed};
  }
  if(typeof module==="object"&&module.exports){module.exports={dayIndex,dateKey,parseDate,chapterInsights,buildPlan,validatePlan,metrics,taskId,TARGETS,MINUTES};return;}
  const A=window.AcademyStudent,api=A?.api,chapters=window.ACADEMY_CHAPTERS,$=id=>document.getElementById(id);
  const form=$("plan-form"),course=$("plan-course"),target=$("plan-target"),exam=$("plan-exam"),minutes=$("plan-minutes"),focus=$("plan-focus"),context=$("plan-context"),account=$("plan-account"),generate=$("plan-generate"),reload=$("plan-reload"),output=$("plan-output"),sync=$("plan-sync"),daySelect=$("plan-day"),prev=$("plan-prev"),next=$("plan-next"),todayBtn=$("plan-today"),retrySave=$("plan-retry-save"),deleteBtn=$("plan-delete");
  if(!form)return;
  const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
  const link=(text,href)=>{const a=node("a",text);a.href=href;return a;};
  const pretty=d=>new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(d*DAY_MS));
  const namesOf=c=>[...new Set((chapters?.[c]||[]).map(x=>x[0]))];
  const focusInputs=new Map(),guestPlans=new Map();
  let active=null,epoch=0,owner=undefined,busy=false,day=0,booting=true;
  function setControls(){
    course.disabled=busy;target.disabled=busy;exam.disabled=busy;minutes.disabled=busy;
    for(const c of focusInputs.values())c.disabled=busy;
    generate.disabled=busy||!active?.names.length;
    reload.disabled=busy;retrySave.disabled=busy;deleteBtn.disabled=busy;
  }
  function setFields(c,p=null){
    target.replaceChildren(...(TARGETS[c]||[]).map(t=>{const e=node("option",t);e.value=t;return e;}));
    target.value=p?.target||TARGETS[c]?.[0]||"";
    const now=dayIndex();exam.min=dateKey(now+1);exam.max=dateKey(now+MAX_DAYS);
    const validExam=p&&p.exam>now&&p.exam<=now+MAX_DAYS;
    exam.value=dateKey(validExam?p.exam:now+30);
    minutes.value=String(p?.minutes||120);
    focusInputs.clear();focus.replaceChildren();
    for(const n of namesOf(c)){
      const label=node("label"),input=node("input");input.type="checkbox";input.checked=p?.focus.includes(n)||false;input.value=n;focusInputs.set(n,input);label.append(input,node("span",n));focus.append(label);
    }
  }
  function clearView(){
    active=null;output.hidden=true;reload.hidden=true;retrySave.hidden=true;context.textContent="Checking chapter progress…";account.textContent="Checking account…";setControls();
  }
  async function loadCourse(){
    const key=++epoch,c=course.value,names=namesOf(c);
    busy=false;clearView();setFields(c);
    let user=null,verified=true;
    try{user=await A?.verifiedUser();}catch{verified=false;}
    if(key!==epoch)return;
    owner=user?.id||null;
    const rec={course:c,names,owner,revision:null,plan:null,canWrite:false,done:new Set(),weak:new Set(),dirty:false,needsReload:false,message:""};
    if(!user||!api){
      if(verified&&!user)rec.plan=guestPlans.get(c)||null;
      account.textContent=verified?"Guest mode: this plan and its completion checkboxes stay in this tab only. Sign in to save across devices.":"Could not verify your account. You can create a temporary plan, but it will not be saved.";
      context.textContent="Chapter priorities use your manual selection until you sign in with saved performance.";
    }else{
      const query=(table,cols)=>api.from(table).select(cols).eq("user_id",user.id).eq("course",c);
      const calls=[query("student_lessons","topic").limit(100),query("student_quiz_attempts","topic,score,total").order("created_at",{ascending:false}).limit(500),query(TABLE,"plan,revision").limit(1)];
      const [l,a,p]=await Promise.allSettled(calls);
      if(key!==epoch)return;
      try{if((await A.verifiedUser())?.id!==user.id||key!==epoch)return;}catch{if(key===epoch){account.textContent="Account changed. Please reload the page.";reload.hidden=false;}return;}
      const lessons=l.status==="fulfilled"&&!l.value.error?l.value.data||[]:[],attempts=a.status==="fulfilled"&&!a.value.error?a.value.data||[]:[];
      const insight=chapterInsights(names,lessons,attempts);rec.done=insight.done;rec.weak=insight.weak;
      const incomplete=l.status!=="fulfilled"||!!l.value?.error||a.status!=="fulfilled"||!!a.value?.error;
      context.textContent=(incomplete?"Some learning history was unavailable. ":"")+rec.done.size+" / "+names.length+" chapters marked complete · "+rec.weak.size+" weaker chapters identified from recent scores (at least 5 questions, below 60% accuracy).";
      if(p.status==="fulfilled"&&!p.value.error){
        rec.canWrite=true;
        const saved=p.value.data?.[0];if(saved){rec.revision=saved.revision;if(validatePlan(saved.plan,c,names))rec.plan=saved.plan;else{account.textContent="Saved plan format is invalid. Generate a new plan to replace it.";rec.invalid=true;}}
        if(!rec.invalid)account.textContent="Signed in: your study plan and task completion are private to your account and saved automatically.";
      }else{
        account.textContent="Cloud study-plan storage is unavailable. You can make a temporary plan; reload after the study planner database is installed or the connection is restored.";
        reload.hidden=false;
      }
    }
    if(key!==epoch)return;active=rec;setFields(c,rec.plan);
    if(rec.plan){day=Math.max(0,Math.min(rec.plan.days.length-1,dayIndex()-rec.plan.start));rec.message=rec.owner?"Saved plan loaded.":"Temporary plan.";renderPlan();}
    setControls();
  }
  function renderPlan(){
    if(!active?.plan){output.hidden=true;return;}
    const rec=active,p=rec.plan,t=dayIndex(),m=metrics(p,rec.names,t),done=new Set(p.done);
    day=Math.max(0,Math.min(p.days.length-1,day));
    output.hidden=false;$("plan-summary").textContent=A?.courseNames?.[p.course]+" · "+p.target+" · target "+pretty(p.exam);
    sync.textContent=rec.message||(!rec.owner?"Temporary plan":"Ready to save");
    const grid=$("plan-metrics");grid.replaceChildren();
    for(const [label,value] of [["Tasks complete",m.complete+" / "+m.taskCount],["Plan progress",m.percent+"%"],["Days before exam",m.remaining],["Chapters scheduled",m.coverage+" / "+rec.names.length]]){const box=node("div",undefined,"mock-stat");box.append(node("span",label),node("strong",String(value)));grid.append(box);}
    $("plan-progress-fill").style.width=m.percent+"%";$("plan-progress").setAttribute("aria-valuenow",String(m.percent));
    let coverage=m.missing.length?"Limited time: "+m.missing.length+" chapter(s) are not scheduled: "+m.missing.join(", ")+". Extend the date or increase daily study time to cover more.":"All listed course chapters have at least one scheduled study or review block.";
    if(m.missed)coverage+=" "+m.missed+" tasks from earlier days remain unchecked. Review them or generate an updated plan.";
    if(t>=p.exam)coverage+=" Your target date has arrived or passed. Generate a new plan if needed.";
    $("plan-coverage").textContent=coverage;
    daySelect.replaceChildren(...p.days.map((_,i)=>{const o=node("option","Day "+(i+1)+" · "+pretty(p.start+i)+(p.start+i===t?" (Today)":""));o.value=String(i);return o;}));daySelect.value=String(day);
    prev.disabled=day===0;next.disabled=day===p.days.length-1;todayBtn.disabled=t<p.start||t>=p.exam;
    const list=$("plan-tasks");list.replaceChildren();const daily=p.days[day];
    daily.forEach((task,j)=>{
      const id=taskId(day,j),checked=done.has(id),row=node("div",undefined,"planner-task"+(checked?" completed":"")),box=node("input");box.type="checkbox";box.id="planner-task-"+id;box.checked=checked;box.disabled=busy;box.setAttribute("aria-label","Mark task "+(j+1)+" complete");
      const content=node("div"),label=node("label");label.htmlFor=box.id;
      let description,links=[];
      if(task.kind==="dpp"){label.textContent="Daily Practice Problems";description="Attempt today's DPP or work through a few questions within the suggested time.";links=[link("Open DPP","daily-practice.html")];}
      else if(task.kind==="mock"){label.textContent="Weekly mathematics mock";description="Try a 25-question mock (50 minutes) if enough questions are available; otherwise use chapter practice.";links=[link("Open mock tests","mock-test.html"),link("Chapter practice","practice.html")];}
      else{
        label.textContent=(task.kind==="study"?"Study: ":"Revise & practise: ")+task.topic;
        description=task.kind==="study"?"Review concepts, examples and notes.":"Revisit concepts and solve practice questions.";
        const query="?level="+encodeURIComponent(p.course)+"&topic="+encodeURIComponent(task.topic);
        links=[link("Study material","article.html"+query),link("Practice questions","practice.html"+query)];
      }
      content.append(label,node("p",description),...links);
      box.addEventListener("change",()=>{
        if(active!==rec||busy)return;
        const selected=new Set(p.done);if(box.checked)selected.add(id);else selected.delete(id);p.done=[...selected];rec.dirty=true;
        if(!rec.owner)guestPlans.set(rec.course,p);
        save(rec);
      });
      row.append(box,content,node("span",String(task.minutes)+" min","planner-task-time"));list.append(row);
    });
    retrySave.hidden=!rec.owner||!rec.canWrite||!rec.dirty||rec.needsReload;reload.hidden=!!rec.canWrite&&!rec.needsReload&&!(!rec.owner&&rec.dirty);
    if(!rec.owner)reload.hidden=true;
    deleteBtn.textContent=rec.revision?"Delete saved plan":"Clear this plan";
    setControls();
  }
  const verifyOwner=async rec=>{if((await A.verifiedUser())?.id!==rec.owner||active!==rec)throw Error("Account changed.");};
  async function save(rec){
    if(active!==rec||!rec.plan||busy)return;
    if(!rec.owner||!rec.canWrite||rec.needsReload){
      rec.message=rec.needsReload?"A newer saved plan exists or the save could not be verified. Reload before saving again.":rec.owner?"Temporary plan — cloud saving unavailable.":"Temporary guest plan — not saved to your account.";
      renderPlan();return;
    }
    busy=true;rec.message="Saving your plan…";renderPlan();
    const old=rec.revision;
    try{
      await verifyOwner(rec);
      const revision=crypto.randomUUID(),write={plan:rec.plan,revision,updated_at:new Date().toISOString()};
      const request=old?api.from(TABLE).update(write).eq("user_id",rec.owner).eq("course",rec.course).eq("revision",old):api.from(TABLE).insert({...write,user_id:rec.owner,course:rec.course});
      const {data,error}=await request.select("revision");
      if(error){if(error.code==="23505")rec.needsReload=true;throw error;}
      if(data?.length!==1||data[0].revision!==revision){rec.needsReload=true;throw Error("Saved plan changed.");}
      await verifyOwner(rec);rec.revision=revision;rec.dirty=false;rec.message="Saved to your account.";
    }catch(e){
      if(active===rec){rec.message=rec.needsReload?"Another saved version exists. Reload the saved plan before continuing.":"Could not confirm saving. Retry saving; your changes remain in this tab.";rec.dirty=true;}
    }finally{if(active===rec){busy=false;renderPlan();}}
  }
  form.addEventListener("submit",e=>{
    e.preventDefault();if(busy||!active)return;
    const rec=active,start=dayIndex(),end=parseDate(exam.value);
    if(rec.plan&&!window.confirm("Replace this course's existing plan and reset its checked tasks?"))return;
    if(rec.invalid&&!window.confirm("Replace the invalid saved plan?"))return;
    try{
      rec.plan=buildPlan({course:rec.course,target:target.value,start,exam:end,minutes:Number(minutes.value),focus:[...focusInputs].filter(([,el])=>el.checked).map(([name])=>name)},rec.names,rec.done,rec.weak);
      rec.invalid=false;rec.dirty=true;day=0;if(!rec.owner)guestPlans.set(rec.course,rec.plan);save(rec);output.scrollIntoView({block:"start"});
    }catch(e){context.textContent=e.message;}
  });
  course.addEventListener("change",()=>{if(busy)return;if(active?.owner&&active.dirty&&!window.confirm("Switch course? Unsaved changes in this plan may be lost.")){course.value=active.course;return;}loadCourse();});
  reload.addEventListener("click",()=>{if(!busy&&(!active?.dirty||window.confirm("Reload saved plan? Unsaved changes in this tab may be lost.")))loadCourse();});
  retrySave.addEventListener("click",()=>{if(active)save(active);});
  daySelect.addEventListener("change",()=>{day=Number(daySelect.value);renderPlan();});
  prev.addEventListener("click",()=>{day--;renderPlan();});next.addEventListener("click",()=>{day++;renderPlan();});todayBtn.addEventListener("click",()=>{if(active?.plan){day=dayIndex()-active.plan.start;renderPlan();}});
  deleteBtn.addEventListener("click",async()=>{
    const rec=active;if(busy||!rec?.plan||!window.confirm("Delete this study plan and its checked tasks? Existing practice results and completed chapters will not be changed."))return;
    if(rec.revision&&rec.canWrite){
      busy=true;rec.message="Deleting plan…";renderPlan();
      try{
        await verifyOwner(rec);const {data,error}=await api.from(TABLE).delete().eq("user_id",rec.owner).eq("course",rec.course).eq("revision",rec.revision).select("revision");
        if(error)throw error;if(data?.length!==1){rec.needsReload=true;throw Error("Plan changed.");}
        await verifyOwner(rec);
      }catch(e){if(active===rec){busy=false;rec.message="Could not confirm deletion. Reload the saved plan or try again.";renderPlan();}return;}
    }
    if(active!==rec)return;
    guestPlans.delete(rec.course);busy=false;rec.plan=null;rec.revision=null;rec.dirty=false;rec.needsReload=false;output.hidden=true;setFields(rec.course);context.textContent="Plan cleared. Generate a fresh plan whenever you like.";setControls();
  });
  api?.auth.onAuthStateChange((event,authSession)=>{
    if(booting||owner===undefined||authSession?.user?.id===owner||(!authSession&&owner===null))return;
    ++epoch;busy=false;clearView();owner=authSession?.user?.id||null;setTimeout(loadCourse,0);
  });
  (async()=>{
    try{const user=await A?.verifiedUser();if(user){
      course.value=A.courseOf(user);
      const r=await api.from("student_profiles").select("course").eq("user_id",user.id).limit(1);
      if(!r.error&&Object.hasOwn(TARGETS,r.data?.[0]?.course))course.value=r.data[0].course;
    }}catch{}
    booting=false;loadCourse();
  })();
})();
