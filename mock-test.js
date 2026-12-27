"use strict";
(() => {
  const MAX=100, MINUTES=2, BATCH=50;
  const shuffle=(values,random=Math.random)=>{
    const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
  };
  function sizes(groups){
    const available=Math.min(MAX,groups.reduce((sum,g)=>sum+g.ids.length,0));
    const active=groups.filter(g=>g.ids.length).length;
    if(!available||active>available)return [];
    return [...new Set([25,50,75,100,available].filter(n=>n>=active&&n<=available))].sort((a,b)=>a-b);
  }
  function choose(groups,n,random=Math.random){
    const seen=new Set(),pools=groups.map(g=>shuffle(g.ids.filter(id=>{if(seen.has(id))return false;seen.add(id);return true;}),random)).filter(p=>p.length);
    if(n<pools.length||n>MAX||n>seen.size)throw Error("Invalid mock question count.");
    const result=[];
    while(result.length<n){
      for(const p of shuffle(pools,random)){if(p.length)result.push(p.pop());if(result.length===n)break;}
    }
    return shuffle(result,random);
  }
  function mix(q,random=Math.random){
    if(typeof q.prompt!=="string"||typeof q.topic!=="string"||!Array.isArray(q.options)||q.options.length!==4||q.options.some(x=>typeof x!=="string")||!Number.isInteger(q.correct_index)||q.correct_index<0||q.correct_index>3)throw Error("A question is invalid.");
    const order=shuffle([0,1,2,3],random);
    return {...q,options:order.map(i=>q.options[i]),correct_index:order.indexOf(q.correct_index)};
  }
  function score(questions,answers,negative){
    let correct=0,incorrect=0,unanswered=0;const wrong=[],chapters=new Map();
    questions.forEach((q,i)=>{
      const c=chapters.get(q.topic)||{topic:q.topic,total:0,correct:0,incorrect:0,unanswered:0};
      c.total++;
      if(answers[i]===null||answers[i]===undefined){unanswered++;c.unanswered++;}
      else if(answers[i]===q.correct_index){correct++;c.correct++;}
      else{incorrect++;c.incorrect++;wrong.push(q.id);}
      chapters.set(q.topic,c);
    });
    return {correct,incorrect,unanswered,wrong,chapters:[...chapters.values()].sort((a,b)=>a.topic.localeCompare(b.topic)),marks:negative?correct*4-incorrect:correct,max:questions.length*(negative?4:1)};
  }
  const remaining=(deadline,now=Date.now())=>Math.max(0,Math.ceil((deadline-now)/1000));
  const format=seconds=>[Math.floor(seconds/60),seconds%60].map(x=>String(x).padStart(2,"0")).join(":");
  if(typeof module==="object"&&module.exports){module.exports={shuffle,sizes,choose,mix,score,remaining,format};return;}
  const A=window.AcademyStudent,api=A?.api,R=window.AcademyRevision;
  const $=id=>document.getElementById(id);
  const setup=$("mock-setup"),session=$("mock-session"),result=$("mock-result"),course=$("mock-course"),count=$("mock-count"),marking=$("mock-marking"),start=$("mock-start"),retry=$("mock-retry");
  if(!setup)return;
  const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined){if(window.AcademyMath)window.AcademyMath.setText(e,text);else e.textContent=text;}if(cls)e.className=cls;return e;};
  const button=(text,fn,cls="btn outline",label)=>{const b=node("button",text,cls);b.type="button";if(label)b.setAttribute("aria-label",label);b.addEventListener("click",fn);return b;};
  const link=(text,href,cls="btn outline")=>{const a=node("a",text,cls);a.href=href;return a;};
  const coverage=$("mock-coverage"),missing=$("mock-missing"),time=$("mock-time"),account=$("mock-account");
  let groups=[],generation=0,s=null,starting=false;
  let loadedCourse=null;
  function resetConfig(message){
    groups=[];loadedCourse=null;count.replaceChildren();count.disabled=true;time.textContent="—";start.disabled=true;retry.hidden=true;missing.hidden=true;coverage.textContent=message;
  }
  function updateConfig(){
    const n=Number(count.value),active=groups.filter(g=>g.ids.length).length;
    time.textContent=n?n*MINUTES+" minutes":"—";
    start.disabled=starting||!loadedCourse||!sizes(groups).includes(n);
    start.textContent=active&&active===groups.length?"Start full-syllabus mock":"Start available-chapter mock";
  }
  async function loadBank(){
    const key=++generation,c=course.value;
    resetConfig("Checking published question bank…");
    if(!api){coverage.textContent="Question bank unavailable. Check your connection, then retry.";retry.hidden=false;return;}
    const topics=[...new Set((window.ACADEMY_CHAPTERS?.[c]||[]).map(x=>x[0]))];
    if(!topics.length){coverage.textContent="Course chapters are unavailable.";retry.hidden=false;return;}
    const next=[];
    try{
      // Fetch lightweight question IDs only; up to 300 candidates per chapter suffices for a 100-question test.
      for(let i=0;i<topics.length;i+=4){
        const batch=await Promise.all(topics.slice(i,i+4).map(async topic=>{
          const {data,error,count:total}=await api.from("academy_questions").select("id",{count:"exact"}).eq("course",c).eq("topic",topic).eq("published",true).order("id").range(0,299);
          if(error)throw error;
          return {topic,ids:[...new Set((data||[]).map(q=>q.id))],total:total??(data||[]).length};
        }));
        if(key!==generation)return;next.push(...batch);
      }
      groups=next;loadedCourse=c;
      const active=groups.filter(g=>g.ids.length),absent=groups.filter(g=>!g.ids.length);
      coverage.textContent=active.length+" of "+groups.length+" chapters have published questions · "+groups.reduce((a,g)=>a+g.total,0)+" questions available.";
      missing.replaceChildren();
      if(absent.length){missing.hidden=false;missing.append(node("strong","Syllabus coverage is incomplete."),node("p","No published questions yet: "+absent.map(g=>g.topic).join(", ")+". The mock will cover available chapters only."));}
      const allowed=sizes(groups);
      count.replaceChildren(...allowed.map(n=>{const o=node("option",String(n));o.value=String(n);return o;}));
      count.disabled=!allowed.length;updateConfig();
      if(!allowed.length){coverage.textContent+=" No mock is available yet.";}
    }catch(e){if(key===generation){resetConfig("Could not load the question bank. Please retry.");retry.hidden=false;}}
  }
  async function accountNote(){
    try{const user=await A?.verifiedUser();account.textContent=user?"Signed in: completed test accuracy and incorrect questions can be saved to your own account.":"Guest mode: take tests freely; sign in before starting to save your results.";}catch{account.textContent="Account could not be verified. Guest tests are available.";}
  }
  course.addEventListener("change",loadBank);count.addEventListener("change",updateConfig);retry.addEventListener("click",loadBank);
  // Auth changes never give a different account ownership of an active test.
  api?.auth.onAuthStateChange((event,authSession)=>{
    if(s&&!s.done&&s.owner&&authSession?.user?.id!==s.owner)s.ownerInvalid=true;
    if(!s&&!starting)setTimeout(accountNote,0);
  });
  setup.addEventListener("submit",async e=>{
    e.preventDefault();if(starting||!loadedCourse||loadedCourse!==course.value||!sizes(groups).includes(Number(count.value)))return;
    starting=true;start.disabled=true;course.disabled=true;count.disabled=true;marking.disabled=true;
    const c=course.value,n=Number(count.value),negative=marking.value==="negative",full=groups.every(g=>g.ids.length>0),ids=choose(groups,n),questionMap=new Map();
    start.textContent="Preparing questions…";
    try{
      for(let i=0;i<ids.length;i+=BATCH){
        const {data,error}=await api.from("academy_questions").select("id,topic,prompt,options,correct_index,explanation").eq("course",c).eq("published",true).in("id",ids.slice(i,i+BATCH));
        if(error)throw error;for(const q of data||[])questionMap.set(q.id,q);
      }
      if(questionMap.size!==ids.length)throw Error("Question bank changed. Please reload it.");
      const questions=ids.map(id=>mix(questionMap.get(id)));
      const owner=(await A.verifiedUser())?.id||null;
      const begun=Date.now();
      s={course:c,questions,answers:Array(n).fill(null),marked:new Set(),index:0,negative,full,owner,ownerInvalid:false,begun,deadline:begun+n*MINUTES*60000,done:false,interval:null};
      setup.hidden=true;session.hidden=false;result.hidden=true;buildSession();s.interval=setInterval(tick,250);tick();session.scrollIntoView({block:"start"});
    }catch(e){coverage.textContent="Unable to start: the question bank or account may have changed. Retry loading and try again.";retry.hidden=false;}
    finally{starting=false;course.disabled=false;count.disabled=!sizes(groups).length;marking.disabled=false;updateConfig();}
  });
  let ui={};
  function buildSession(){
    session.replaceChildren();
    const heading=node("div",undefined,"mock-test-heading");
    const title=node("div");title.append(node("h2",s.full?"Full syllabus mock":"Available-chapter mock"),node("p",A.courseNames[s.course]+" · "+s.questions.length+" questions","ct-muted"));
    ui.timer=node("div",format(remaining(s.deadline)),"mock-timer");ui.timer.setAttribute("aria-label","Time remaining");heading.append(title,ui.timer);
    const layout=node("div",undefined,"mock-layout"),main=node("div",undefined,"mock-panel"),side=node("aside",undefined,"mock-panel");
    ui.meta=node("p",undefined,"ct-muted");ui.prompt=node("div",undefined,"mock-question");ui.options=node("div");
    const actions=node("div",undefined,"mock-btn-row");
    ui.prev=button("Previous",()=>navigate(s.index-1));ui.next=button("Next",()=>navigate(s.index+1),"btn navy");
    ui.mark=button("Mark for review",()=>{if(!active())return;if(s.marked.has(s.index))s.marked.delete(s.index);else s.marked.add(s.index);renderQuestion();});
    ui.clear=button("Clear answer",()=>{if(!active())return;s.answers[s.index]=null;renderQuestion();});
    actions.append(ui.prev,ui.next,ui.mark,ui.clear);main.append(ui.meta,ui.prompt,ui.options,actions);
    ui.progress=node("p","", "ct-muted");ui.progress.setAttribute("role","status");
    ui.palette=node("div",undefined,"mock-palette");
    side.append(node("h3","Question navigator"),ui.progress,ui.palette,node("p","Green = answered · gold underline = marked for review · dark outline = current","mock-legend"),button("Submit test",()=>finish(false),"btn navy"));
    layout.append(main,side);session.append(heading,layout);renderQuestion();
  }
  function active(){if(!s||s.done)return false;if(Date.now()>=s.deadline){finish(true);return false;}return true;}
  function navigate(index){if(!active()||index<0||index>=s.questions.length)return;s.index=index;renderQuestion();}
  function renderQuestion(){
    if(!s||s.done)return;
    const i=s.index,q=s.questions[i];
    ui.meta.textContent="Question "+(i+1)+" / "+s.questions.length+" · "+q.topic;
    if(window.AcademyMath)window.AcademyMath.setText(ui.prompt,q.prompt);else ui.prompt.textContent=q.prompt;ui.options.replaceChildren();
    q.options.forEach((choice,j)=>{
      const b=button("",()=>{if(!active())return;s.answers[i]=j;renderQuestion();},"mock-option"+(s.answers[i]===j?" selected":""));
      b.setAttribute("aria-pressed",String(s.answers[i]===j));b.append(node("span","ABCD"[j]+".","mock-letter"),node("span",choice));ui.options.append(b);
    });
    ui.prev.disabled=i===0;ui.next.disabled=i===s.questions.length-1;ui.clear.disabled=s.answers[i]===null;
    ui.mark.textContent=s.marked.has(i)?"Unmark review":"Mark for review";ui.mark.setAttribute("aria-pressed",String(s.marked.has(i)));
    ui.progress.textContent=s.answers.filter(a=>a!==null).length+" / "+s.questions.length+" answered · "+s.marked.size+" marked";
    ui.palette.replaceChildren(...s.questions.map((_,j)=>{
      const answered=s.answers[j]!==null,marked=s.marked.has(j);
      const b=button(String(j+1),()=>navigate(j),"mock-num"+(answered?" answered":"")+(marked?" marked":"")+(j===i?" current":""),"Question "+(j+1)+(answered?", answered":", unanswered")+(marked?", marked for review":""));
      if(j===i)b.setAttribute("aria-current","step");return b;
    }));
  }
  function tick(){
    if(!s||s.done)return;const left=remaining(s.deadline);
    ui.timer.textContent=format(left);ui.timer.classList.toggle("urgent",left<=60);
    if(left===0)finish(true);
  }
  function finish(auto){
    if(!s||s.done)return;
    const unanswered=s.answers.filter(a=>a===null).length;
    if(!auto&&!window.confirm("Submit your test? "+unanswered+" unanswered question(s). You cannot change answers afterward."))return;
    if(s.done)return;
    auto=auto||Date.now()>=s.deadline;
    s.done=true;clearInterval(s.interval);
    const done=s,elapsed=Math.min(done.questions.length*MINUTES*60,Math.max(0,Math.round((Date.now()-done.begun)/1000)));
    const stats=score(done.questions,done.answers,done.negative);
    renderResult(done,stats,elapsed,auto);save(done,stats,elapsed);
  }
  function renderResult(done,stats,elapsed,auto){
    session.hidden=true;result.hidden=false;result.replaceChildren();
    result.append(node("h2",auto?"Time's up — test submitted":"Mock test result"),node("p",A.courseNames[done.course]+" · "+(done.full?"Full syllabus":"Available chapters")+" · "+format(elapsed)+" elapsed","ct-muted"));
    const statsGrid=node("div",undefined,"mock-stats");
    for(const [name,val] of [["Marks",stats.marks+" / "+stats.max],["Correct",stats.correct],["Incorrect",stats.incorrect],["Unanswered",stats.unanswered]]){
      const card=node("div",undefined,"mock-stat");card.append(node("span",name),node("strong",String(val)));statsGrid.append(card);
    }
    result.append(statsGrid,node("p","Accuracy across all questions: "+Math.round(stats.correct/done.questions.length*100)+"% · "+(done.negative?"+4 / −1 / 0":"+1 / 0 / 0")+" marking. Your saved history uses correct answers out of total, not negative marks.","ct-muted"));
    done.saveBox=node("div","Saving result…","mock-save");done.saveBox.setAttribute("role","status");result.append(done.saveBox);
    const actions=node("div",undefined,"mock-actions");
    actions.append(button("New mock test",()=>{s=null;result.hidden=true;setup.hidden=false;setup.scrollIntoView({block:"start"});accountNote();loadBank();},"btn navy"),link("Performance analysis","student-performance.html"),link("Revision notebook","student-revision.html"),link("Student dashboard","dashboard.html"));
    result.append(actions,node("h3","Chapter-wise analysis"));
    const scroll=node("div",undefined,"mock-table-scroll"),table=node("table",undefined,"mock-results-table"),th=node("thead"),header=node("tr");
    ["Chapter","Questions","Correct","Incorrect","Unanswered"].forEach(x=>{const t=node("th",x);t.scope="col";header.append(t);});th.append(header);table.append(th);
    const tb=node("tbody");
    stats.chapters.forEach(c=>{const tr=node("tr");[c.topic,c.total,c.correct,c.incorrect,c.unanswered].forEach(x=>tr.append(node("td",String(x))));tb.append(tr);});table.append(tb);scroll.append(table);result.append(scroll,node("h3","Answer review & solutions"));
    done.questions.forEach((q,i)=>{
      const a=done.answers[i],state=a===null?"Unanswered":a===q.correct_index?"Correct":"Incorrect";
      const details=node("details",undefined,"mock-review");
      details.append(node("summary",(i+1)+". "+q.prompt+" — "+state),node("p","Chapter: "+q.topic,"ct-muted"),node("p","Your answer: "+(a===null?"Not answered":q.options[a]),a===q.correct_index?"mock-correct":a===null?"mock-unanswered":"mock-wrong"),node("p","Correct answer: "+q.options[q.correct_index],"mock-correct"),node("p",q.explanation||"No explanation provided."));
      if(window.AcademyReport)details.append(window.AcademyReport.link(q,"mock"));
      result.append(details);
    });result.scrollIntoView({block:"start"});
  }
  async function save(done,stats,elapsed){
    if(!done.owner){done.saveBox.textContent="Guest test complete. No result or incorrect questions were saved.";return;}
    if(done.ownerInvalid){done.saveBox.textContent="Account changed during the test. Result not saved.";return;}
    try{
      if((await A.verifiedUser())?.id!==done.owner)throw Error("Account changed.");
      const {error}=await api.from("student_quiz_attempts").insert({user_id:done.owner,course:done.course,score:stats.correct,total:done.questions.length,topic:done.full?"Full syllabus mock":"Available-chapter mock",attempt_mode:"test",duration_seconds:elapsed});
      if(error)throw error;
      done.saveBox.textContent="Test accuracy saved to your student history.";
    }catch{done.saveBox.textContent="Result could not be saved to your student history.";}
    if(!stats.wrong.length)return;
    try{
      if(!R)throw Error("Revision unavailable.");
      await R.missed(done.owner,stats.wrong);
      done.saveBox.textContent+=" Incorrect questions added to your revision notebook.";
    }catch{done.saveBox.textContent+=" Incorrect questions could not be saved for revision.";}
  }
  (async()=>{
    try{const user=await A?.verifiedUser();if(user)course.value=A.courseOf(user);}catch{}
    accountNote();loadBank();
  })();
})();
