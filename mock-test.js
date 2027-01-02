"use strict";
(() => {
  const MAX=100, MINUTES=2, BATCH=50;
  const SCHOOL=Array.from([
    {course:"class11",name:"Class 11",prefix:"c11",chapters:14},
    {course:"class12",name:"Class 12",prefix:"c12",chapters:13}
  ].flatMap(group=>Array.from({length:10},(_,i)=>{
    const number=String(i+1).padStart(2,"0");
    return Object.freeze({id:group.course+"-"+number,title:group.name+" Mock Test "+number,course:group.course,questionPrefix:group.prefix,chapters:group.chapters,minutes:60,count:30});
  })));
  const FIXED=Object.freeze([...SCHOOL,...["main","advanced"].flatMap(kind=>Array.from({length:5},(_,i)=>{
    const number=String(i+1).padStart(2,"0");
    return Object.freeze({id:"jee-"+kind+"-"+number,title:"JEE "+(kind==="main"?"Main":"Advanced")+" Mock Test "+number,course:"jee",kind,chapters:6,minutes:kind==="main"?75:90,count:25});
  }))]);
  const fixedSpec=(id,course)=>FIXED.find(p=>p.id===id&&p.course===course)||null;
  const typeOf=q=>q.type||"single";
  const parseIntegerAnswer=value=>{const t=String(value??"").trim();if(!/^[+-]?\d+$/.test(t))return null;const n=Number(t);return Number.isSafeInteger(n)?n:null;};
  function validQuestion(q){
    if(!q||typeof q.prompt!=="string"||!q.prompt.trim()||typeof q.topic!=="string")return false;
    if(typeOf(q)==="integer")return Number.isSafeInteger(q.correct_value)&&q.options===undefined&&q.correct_indices===undefined&&q.correct_index===undefined;
    if(!Array.isArray(q.options)||q.options.length!==4||q.options.some(v=>typeof v!=="string"||!v.trim())||new Set(q.options).size!==4)return false;
    if(typeOf(q)==="multiple")return Array.isArray(q.correct_indices)&&q.correct_indices.length>=2&&q.correct_indices.length<=4&&new Set(q.correct_indices).size===q.correct_indices.length&&q.correct_indices.every(i=>Number.isInteger(i)&&i>=0&&i<4);
    return typeOf(q)==="single"&&Number.isInteger(q.correct_index)&&q.correct_index>=0&&q.correct_index<4;
  }
  function validatePaper(raw,spec,topics){
    if(!spec||!raw||raw.id!==spec.id||raw.title!==spec.title||raw.course!==spec.course||raw.minutes!==spec.minutes||!Array.isArray(raw.questions)||raw.questions.length!==spec.count||topics.length!==spec.chapters)throw Error("Invalid fixed test paper.");
    const seen=new Set(),prompts=new Set(),coverage=new Map(),types=new Map();
    const prefix=spec.kind?spec.id+"-q":spec.questionPrefix+"-mock-"+spec.id.slice(-2)+"-q";
    for(const q of raw.questions){
      if(!validQuestion(q)||typeof q.id!=="string"||!q.id.startsWith(prefix)||seen.has(q.id)||prompts.has(q.prompt.trim())||!topics.includes(q.topic)||typeof q.explanation!=="string"||!q.explanation.includes("Solution:")||!q.explanation.includes("Short trick:"))throw Error("Invalid question in fixed test paper.");
      seen.add(q.id);prompts.add(q.prompt.trim());coverage.set(q.topic,(coverage.get(q.topic)||0)+1);types.set(typeOf(q),(types.get(typeOf(q))||0)+1);
    }
    if(topics.some(t=>(coverage.get(t)||0)<2))throw Error("Incomplete fixed paper coverage.");
    const expected=spec.kind==="advanced"?{single:15,multiple:5,integer:5}:spec.kind==="main"?{single:20,integer:5}:{single:spec.count};
    if(types.size!==Object.keys(expected).length||Object.entries(expected).some(([type,count])=>types.get(type)!==count))throw Error("Unexpected question type distribution.");
    return raw;
  }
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
    if(!validQuestion(q))throw Error("A question is invalid.");
    if(typeOf(q)==="integer")return {...q};
    const order=shuffle([0,1,2,3],random),options=order.map(i=>q.options[i]);
    if(typeOf(q)==="multiple")return {...q,options,correct_indices:q.correct_indices.map(i=>order.indexOf(i)).sort((a,b)=>a-b)};
    return {...q,options,correct_index:order.indexOf(q.correct_index)};
  }
  const answered=a=>a!==null&&a!==undefined&&(!Array.isArray(a)||a.length>0);
  function isCorrect(q,a){
    if(!answered(a))return false;
    if(typeOf(q)==="integer")return parseIntegerAnswer(a)===q.correct_value;
    if(typeOf(q)==="multiple")return Array.isArray(a)&&new Set(a).size===q.correct_indices.length&&a.length===q.correct_indices.length&&q.correct_indices.every(i=>a.includes(i));
    return a===q.correct_index;
  }
  const responseText=(q,a)=>!answered(a)?"Not answered":typeOf(q)==="integer"?String(a):typeOf(q)==="multiple"?a.map(i=>"ABCD"[i]+". "+q.options[i]).join("\n"):q.options[a];
  const correctText=q=>typeOf(q)==="integer"?String(q.correct_value):typeOf(q)==="multiple"?responseText(q,q.correct_indices):q.options[q.correct_index];
  function score(questions,answers,negative,advanced=false){
    let correct=0,incorrect=0,unanswered=0,marks=0;const wrong=[],chapters=new Map();
    questions.forEach((q,i)=>{
      const c=chapters.get(q.topic)||{topic:q.topic,total:0,correct:0,incorrect:0,unanswered:0};c.total++;
      if(!answered(answers[i])){unanswered++;c.unanswered++;}
      else if(isCorrect(q,answers[i])){correct++;c.correct++;marks+=negative||advanced?4:1;}
      else{incorrect++;c.incorrect++;wrong.push(q.id);marks-=advanced?(typeOf(q)==="multiple"?2:typeOf(q)==="integer"?0:1):negative?1:0;}
      chapters.set(q.topic,c);
    });
    return {correct,incorrect,unanswered,wrong,chapters:[...chapters.values()].sort((a,b)=>a.topic.localeCompare(b.topic)),marks,max:questions.length*(negative||advanced?4:1)};
  }
  const remaining=(deadline,now=Date.now())=>Math.max(0,Math.ceil((deadline-now)/1000));
  const format=seconds=>[Math.floor(seconds/60),seconds%60].map(x=>String(x).padStart(2,"0")).join(":");
  if(typeof module==="object"&&module.exports){module.exports={shuffle,sizes,choose,mix,score,remaining,format,FIXED,fixedSpec,validatePaper,parseIntegerAnswer,isCorrect,answered,correctText,responseText};return;}
  const A=window.AcademyStudent,api=A?.api,R=window.AcademyRevision,courseNames=A?.courseNames||{class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics"};
  const $=id=>document.getElementById(id);
  const setup=$("mock-setup"),session=$("mock-session"),result=$("mock-result"),course=$("mock-course"),count=$("mock-count"),marking=$("mock-marking"),start=$("mock-start"),retry=$("mock-retry");
  if(!setup)return;
  const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined){if(window.AcademyMath)window.AcademyMath.setText(e,text);else e.textContent=text;}if(cls)e.className=cls;return e;};
  const button=(text,fn,cls="btn outline",label)=>{const b=node("button",text,cls);b.type="button";if(label)b.setAttribute("aria-label",label);b.addEventListener("click",fn);return b;};
  const link=(text,href,cls="btn outline")=>{const a=node("a",text,cls);a.href=href;return a;};
  const coverage=$("mock-coverage"),missing=$("mock-missing"),time=$("mock-time"),account=$("mock-account");
  let groups=[],generation=0,s=null,starting=false;
  const paperSelect=$("mock-paper"),paperField=$("mock-paper-field"),paperNote=$("mock-paper-note"),modeNote=$("mock-mode-note");
  let loadedCourse=null,loadedPaper=null;
  const selectedFixed=()=>fixedSpec(paperSelect?.value,course.value);
  function syncPaperOptions(preferred=""){
    if(!paperSelect)return;
    const choices=FIXED.filter(p=>p.course===course.value);
    paperSelect.replaceChildren(...[{id:"",title:"Random full-syllabus mock"},...choices].map(p=>{const o=node("option",p.title);o.value=p.id;return o;}));
    paperSelect.value=choices.some(p=>p.id===preferred)?preferred:"";
    paperSelect.disabled=!choices.length;
    paperField.hidden=!choices.length;paperNote.hidden=!choices.length;
    if(choices.length)paperNote.textContent=course.value==="jee"?"Choose from 5 Main-style and 5 Advanced-style mathematics papers, or a random mock.":courseNames[course.value]+": choose one of "+choices.length+" fixed, full-syllabus papers (30 questions, 60 minutes) or a random mock.";
    configureMarking();
  }
  function configureMarking(){
    const spec=selectedFixed(),advanced=spec?.kind==="advanced";
    const advancedOption=$("mock-advanced-marking");if(advancedOption)advancedOption.hidden=!advanced;
    if(spec)marking.value=advanced?"advanced":"negative";
    else if(marking.value==="advanced")marking.value="negative";
    marking.disabled=!!spec?.kind;
  }
  const ready=()=>!!loadedCourse&&loadedCourse===course.value&&(selectedFixed()?loadedPaper?.id===selectedFixed().id&&Number(count.value)===selectedFixed().count:!loadedPaper&&sizes(groups).includes(Number(count.value)));
  function resetConfig(message){
    groups=[];loadedCourse=null;loadedPaper=null;count.replaceChildren();count.disabled=true;time.textContent="—";start.disabled=true;retry.hidden=true;missing.hidden=true;coverage.textContent=message;
  }
  function updateConfig(){
    const n=Number(count.value),active=groups.filter(g=>g.ids.length).length,spec=selectedFixed();
    time.textContent=n?(spec?spec.minutes:n*MINUTES)+" minutes":"—";
    start.disabled=starting||!ready();
    start.textContent=spec?"Start "+spec.title:active&&active===groups.length?"Start full-syllabus mock":"Start available-chapter mock";
  }
  async function loadBank(){
    const key=++generation,c=course.value;
    const spec=selectedFixed();
    resetConfig(spec?"Loading "+spec.title+"…":"Checking published question bank…");
    configureMarking();
    if(modeNote)modeNote.textContent=spec?.kind==="main"?"Main-style: 20 single-correct MCQs + 5 integer answers. +4 correct, −1 wrong, 0 blank. All six mathematics topic groups covered. Mathematics-only academy practice, not an official PCM paper. Do not refresh during the test.":spec?.kind==="advanced"?"Advanced-style: 15 single-correct MCQs + 5 multiple-correct + 5 integer answers. +4 correct; wrong: single −1, multiple −2, integer 0. No partial credit; all correct options and no incorrect ones must be selected. All six mathematics topic groups covered. Academy scoring, not an official PCM paper. Do not refresh.":spec?"Fixed paper: all "+spec.chapters+" chapters, at least two questions per chapter, detailed solutions and short tricks after submission. This is an academy self-test, not an official exam. Don't refresh or close the page during the test.":"Questions are drawn across all available chapters without repeats. This is a mathematics self-test, not an official exam. Don't refresh or close the page during your test.";
    accountNote();
    const topics=[...new Set((window.ACADEMY_CHAPTERS?.[c]||[]).map(x=>x[0]))].filter(t=>!spec?.kind||!t.startsWith("JEE "));
    if(spec){
      try{
        const response=await fetch("mock-papers/"+spec.id+".json?v=1");
        if(!response.ok)throw Error("Paper unavailable.");
        const raw=validatePaper(await response.json(),spec,topics);
        if(key!==generation)return;
        loadedPaper=raw;loadedCourse=c;
        const option=node("option",String(spec.count));option.value=String(spec.count);count.replaceChildren(option);count.disabled=true;
        coverage.textContent="All "+spec.chapters+(spec.kind?" mathematics topic groups":" chapters")+" covered · "+spec.count+" questions · "+spec.minutes+" minutes.";
        updateConfig();
      }catch(e){if(key===generation){resetConfig("Could not load the fixed paper. Check your connection and retry.");retry.hidden=false;}}
      return;
    }
    if(!api){coverage.textContent="Question bank unavailable. Check your connection, then retry.";retry.hidden=false;return;}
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
    const key=generation;
    try{const user=await A?.verifiedUser();if(key!==generation)return;account.textContent=user?(selectedFixed()?"Signed in: completed test accuracy can be saved to your own account. Review incorrect questions on the result page.":"Signed in: completed test accuracy and incorrect questions can be saved to your own account."):"Guest mode: take tests freely; sign in before starting to save your results.";}catch{if(key===generation)account.textContent="Account could not be verified. Guest tests are available.";}
  }
  course.addEventListener("change",()=>{syncPaperOptions(course.value==="jee"?"jee-main-01":"");loadBank();});
  paperSelect?.addEventListener("change",()=>{if(selectedFixed())configureMarking();loadBank();});
  count.addEventListener("change",updateConfig);retry.addEventListener("click",loadBank);
  // Auth changes never give a different account ownership of an active test.
  api?.auth.onAuthStateChange((event,authSession)=>{
    if(s&&!s.done&&s.owner&&authSession?.user?.id!==s.owner)s.ownerInvalid=true;
    if(!s&&!starting)setTimeout(accountNote,0);
  });
  setup.addEventListener("submit",async e=>{
    e.preventDefault();if(starting||!ready())return;
    starting=true;start.disabled=true;course.disabled=true;count.disabled=true;marking.disabled=true;if(paperSelect)paperSelect.disabled=true;
    const c=course.value,n=Number(count.value),negative=marking.value==="negative",advanced=marking.value==="advanced",paper=loadedPaper,full=!!paper||groups.every(g=>g.ids.length>0),minutes=paper?paper.minutes:n*MINUTES;
    start.textContent="Preparing questions…";
    try{
      let questions;
      if(paper){questions=paper.questions.map(q=>mix(q));}
      else{
        const ids=choose(groups,n),questionMap=new Map();
        for(let i=0;i<ids.length;i+=BATCH){
          const {data,error}=await api.from("academy_questions").select("id,topic,prompt,options,correct_index,explanation").eq("course",c).eq("published",true).in("id",ids.slice(i,i+BATCH));
          if(error)throw error;for(const q of data||[])questionMap.set(q.id,q);
        }
        if(questionMap.size!==ids.length)throw Error("Question bank changed. Please reload it.");
        questions=ids.map(id=>mix(questionMap.get(id)));
      }
      let owner=null;
      try{owner=(await A?.verifiedUser())?.id||null;}catch(e){if(!paper)throw e;}
      const begun=Date.now();
      s={course:c,paper:paper?{id:paper.id,title:paper.title}:null,questions,answers:Array(n).fill(null),marked:new Set(),index:0,negative,advanced,full,owner,ownerInvalid:false,begun,deadline:begun+minutes*60000,done:false,interval:null};
      setup.hidden=true;session.hidden=false;result.hidden=true;buildSession();s.interval=setInterval(tick,250);tick();session.scrollIntoView({block:"start"});
    }catch(e){coverage.textContent="Unable to start: the question bank or account may have changed. Retry loading and try again.";retry.hidden=false;}
    finally{starting=false;course.disabled=false;count.disabled=!!selectedFixed()||!sizes(groups).length;marking.disabled=!!selectedFixed()?.kind;if(paperSelect)paperSelect.disabled=!FIXED.some(p=>p.course===course.value);updateConfig();}
  });
  let ui={};
  function buildSession(){
    session.replaceChildren();
    const heading=node("div",undefined,"mock-test-heading");
    const title=node("div");title.append(node("h2",s.paper?s.paper.title:s.full?"Full syllabus mock":"Available-chapter mock"),node("p",courseNames[s.course]+" · "+s.questions.length+" questions","ct-muted"));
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
    const i=s.index,q=s.questions[i],kind=typeOf(q),typeLabel=kind==="integer"?"Integer answer":kind==="multiple"?"Multiple correct":"Single correct";
    ui.meta.textContent="Question "+(i+1)+" / "+s.questions.length+" · "+q.topic+(s.paper?.id.startsWith("jee-")?" · "+typeLabel:"");
    if(window.AcademyMath)window.AcademyMath.setText(ui.prompt,q.prompt);else ui.prompt.textContent=q.prompt;ui.options.replaceChildren();
    if(kind==="integer"){
      const field=node("label",undefined,"mock-integer-label");field.htmlFor="mock-integer-answer";
      field.textContent="Enter an integer (including a minus sign if needed)";
      const input=node("input",undefined,"mock-integer");input.id="mock-integer-answer";input.type="text";input.inputMode="text";input.autocomplete="off";input.spellcheck=false;input.placeholder="e.g. −12";input.value=answered(s.answers[i])?String(s.answers[i]):"";
      const help=node("p","", "ct-muted");help.id="mock-integer-help";help.setAttribute("aria-live","polite");input.setAttribute("aria-describedby",help.id);
      input.addEventListener("input",()=>{
        if(!active())return;
        const raw=input.value.replace(/−/g,"-");
        const val=parseIntegerAnswer(raw);
        s.answers[i]=val;
        const invalid=!!raw.trim()&&val===null;
        input.setAttribute("aria-invalid",String(invalid));
        help.textContent=invalid?"Enter a whole number only. This question is not yet answered.":"";
        renderProgress();
      });
      ui.options.append(field,input,help);
    }else{
      if(kind==="multiple")ui.options.append(node("p","Select all correct options. Exact match required for credit.","ct-muted"));
      q.options.forEach((choice,j)=>{
        const selected=kind==="multiple"?Array.isArray(s.answers[i])&&s.answers[i].includes(j):s.answers[i]===j;
        const b=button("",()=>{
          if(!active())return;
          if(kind==="multiple"){
            const set=new Set(Array.isArray(s.answers[i])?s.answers[i]:[]);
            if(set.has(j))set.delete(j);else set.add(j);
            s.answers[i]=set.size?[...set].sort((a,b)=>a-b):null;
          }else s.answers[i]=j;
          renderQuestion();
        },"mock-option"+(selected?" selected":""));
        b.setAttribute("aria-pressed",String(selected));b.append(node("span","ABCD"[j]+".","mock-letter"),node("span",choice));ui.options.append(b);
      });
    }
    renderProgress();
  }
  function renderProgress(){
    const i=s.index;
    ui.prev.disabled=i===0;ui.next.disabled=i===s.questions.length-1;ui.clear.disabled=!answered(s.answers[i]);
    ui.mark.textContent=s.marked.has(i)?"Unmark review":"Mark for review";ui.mark.setAttribute("aria-pressed",String(s.marked.has(i)));
    ui.progress.textContent=s.answers.filter(answered).length+" / "+s.questions.length+" answered · "+s.marked.size+" marked";
    ui.palette.replaceChildren(...s.questions.map((_,j)=>{
      const hasAnswer=answered(s.answers[j]),marked=s.marked.has(j);
      const b=button(String(j+1),()=>navigate(j),"mock-num"+(hasAnswer?" answered":"")+(marked?" marked":"")+(j===i?" current":""),"Question "+(j+1)+(hasAnswer?", answered":", unanswered")+(marked?", marked for review":""));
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
    const unanswered=s.answers.filter(a=>!answered(a)).length;
    if(!auto&&!window.confirm("Submit your test? "+unanswered+" unanswered question(s). You cannot change answers afterward."))return;
    if(s.done)return;
    auto=auto||Date.now()>=s.deadline;
    s.done=true;clearInterval(s.interval);
    const done=s,elapsed=Math.min((done.deadline-done.begun)/1000,Math.max(0,Math.round((Date.now()-done.begun)/1000)));
    const stats=score(done.questions,done.answers,done.negative,done.advanced);
    renderResult(done,stats,elapsed,auto);save(done,stats,elapsed);
  }
  function renderResult(done,stats,elapsed,auto){
    session.hidden=true;result.hidden=false;result.replaceChildren();
    result.append(node("h2",auto?"Time's up — test submitted":"Mock test result"),node("p",courseNames[done.course]+" · "+(done.paper?done.paper.title:done.full?"Full syllabus":"Available chapters")+" · "+format(elapsed)+" elapsed","ct-muted"));
    const statsGrid=node("div",undefined,"mock-stats");
    for(const [name,val] of [["Marks",stats.marks+" / "+stats.max],["Correct",stats.correct],["Incorrect",stats.incorrect],["Unanswered",stats.unanswered]]){
      const card=node("div",undefined,"mock-stat");card.append(node("span",name),node("strong",String(val)));statsGrid.append(card);
    }
    result.append(statsGrid,node("p","Accuracy across all questions: "+Math.round(stats.correct/done.questions.length*100)+"% · "+(done.advanced?"+4 correct; wrong: single −1, multiple −2, integer 0; no partial credit":done.negative?"+4 / −1 / 0":"+1 / 0 / 0")+" marking. Your saved history uses correct answers out of total, not negative marks.","ct-muted"));
    done.saveBox=node("div","Saving result…","mock-save");done.saveBox.setAttribute("role","status");result.append(done.saveBox);
    const actions=node("div",undefined,"mock-actions");
    actions.append(button("New mock test",()=>{s=null;result.hidden=true;setup.hidden=false;setup.scrollIntoView({block:"start"});accountNote();loadBank();},"btn navy"),link("Performance analysis","student-performance.html"),link("Revision notebook","student-revision.html"),link("Student dashboard","dashboard.html"));
    result.append(actions,node("h3","Chapter-wise analysis"));
    const scroll=node("div",undefined,"mock-table-scroll"),table=node("table",undefined,"mock-results-table"),th=node("thead"),header=node("tr");
    ["Chapter","Questions","Correct","Incorrect","Unanswered"].forEach(x=>{const t=node("th",x);t.scope="col";header.append(t);});th.append(header);table.append(th);
    const tb=node("tbody");
    stats.chapters.forEach(c=>{const tr=node("tr");[c.topic,c.total,c.correct,c.incorrect,c.unanswered].forEach(x=>tr.append(node("td",String(x))));tb.append(tr);});table.append(tb);scroll.append(table);result.append(scroll,node("h3","Answer review & solutions"));
    done.questions.forEach((q,i)=>{
      const a=done.answers[i],state=!answered(a)?"Unanswered":isCorrect(q,a)?"Correct":"Incorrect";
      const details=node("details",undefined,"mock-review");
      details.append(node("summary",(i+1)+". "+q.prompt+" — "+state),node("p","Chapter: "+q.topic,"ct-muted"),node("p","Your answer: "+responseText(q,a),isCorrect(q,a)?"mock-correct":!answered(a)?"mock-unanswered":"mock-wrong"),node("p","Correct answer: "+correctText(q),"mock-correct"),node("p",q.explanation||"No explanation provided."));
      if(!done.paper&&window.AcademyReport)details.append(window.AcademyReport.link(q,"mock"));
      result.append(details);
    });result.scrollIntoView({block:"start"});
  }
  async function save(done,stats,elapsed){
    if(!done.owner){done.saveBox.textContent="Guest test complete. No result or incorrect questions were saved.";return;}
    if(done.ownerInvalid){done.saveBox.textContent="Account changed during the test. Result not saved.";return;}
    try{
      if((await A.verifiedUser())?.id!==done.owner)throw Error("Account changed.");
      const {error}=await api.from("student_quiz_attempts").insert({user_id:done.owner,course:done.course,score:stats.correct,total:done.questions.length,topic:done.paper?done.paper.title:done.full?"Full syllabus mock":"Available-chapter mock",attempt_mode:"test",duration_seconds:elapsed});
      if(error)throw error;
      done.saveBox.textContent="Test accuracy saved to your student history.";
    }catch{done.saveBox.textContent="Result could not be saved to your student history.";}
    if(!stats.wrong.length)return;
    if(done.paper){done.saveBox.textContent+=" Fixed-paper incorrect questions are available in the answer review on this page.";return;}
    try{
      if(!R)throw Error("Revision unavailable.");
      await R.missed(done.owner,stats.wrong);
      done.saveBox.textContent+=" Incorrect questions added to your revision notebook.";
    }catch{done.saveBox.textContent+=" Incorrect questions could not be saved for revision.";}
  }
  (async()=>{
    const params=new URLSearchParams(location.search),requested=params.get("course");
    if(Object.hasOwn(courseNames,requested))course.value=requested;
    else {try{const user=await A?.verifiedUser();if(user)course.value=A.courseOf(user);}catch{}}
    syncPaperOptions(params.get("paper")||(course.value==="jee"?"jee-main-01":""));
    loadBank();
  })();
})();

