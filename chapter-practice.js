"use strict";
(() => {
 const $=s=>document.querySelector(s), A=window.AcademyStudent, api=A?.api, chapters=window.ACADEMY_CHAPTERS, bank=window.ACADEMY_STARTER_QUESTIONS||[];
 const setup=$("#ct-setup"), session=$("#ct-session"), result=$("#ct-result"), course=$("#ct-course"), topic=$("#ct-topic"), mode=$("#ct-mode"), count=$("#ct-count"), availability=$("#ct-availability"), start=$("#ct-start");
 if(!setup||!chapters)return;
 const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x};
 const button=(text,fn,cls="btn navy")=>{const b=el("button",text,cls);b.type="button";b.onclick=fn;return b};
 const MAX_QUESTIONS=100;
 const missing=e=>["42P01","PGRST205"].includes(e?.code);
 const missingColumn=e=>["42703","PGRST204"].includes(e?.code);
 let available=[], generation=0, state=null, timer=null;
 const params=new URLSearchParams(location.search);
 const requested=(params.get("level")||"").toLowerCase().replace(/ /g,"");
 if(Object.hasOwn(chapters,requested))course.value=requested;
 function fillTopics(wanted=""){
   topic.replaceChildren(new Option("All chapters", ""));
   chapters[course.value].forEach(x=>topic.add(new Option(x[0],x[0])));
   const match=[...topic.options].find(o=>o.value.toLowerCase()===wanted.toLowerCase());
   topic.value=match?.value||"";
 }
 fillTopics(params.get("topic")||"");
 function refreshMode(){
   start.textContent=mode.value==="test"?"Start timed test":"Start practice";
   const n=Number(count.value),duration=n>0&&!count.disabled?n*2+" minutes for this test. ":"";
   $("#ct-mode-help").textContent=mode.value==="test"?duration+"2 minutes per question. Answers are revealed only after submission. +1 for correct, no negative marks.":"See the solution after each answer. +1 for correct, no negative marks.";
 }
 async function load(){
   const token=++generation,c=course.value,t=topic.value;
   start.disabled=true;count.disabled=true;count.replaceChildren();availability.textContent="Loading questions…";refreshMode();
   let rows=[], fallback=false;
   try{
     if(!api)fallback=true;
     else{
       for(let offset=0;offset<1000;offset+=200){
         let q=api.from("academy_questions").select("id,course,topic,prompt,options,correct_index,explanation").eq("published",true).eq("course",c);
         if(t)q=q.eq("topic",t);
         const r=await q.order("id").range(offset,offset+199);
         if(r.error){if(missing(r.error)){fallback=true;break;}throw r.error;}
         rows.push(...(r.data||[]));if((r.data||[]).length<200)break;
       }
     }
     if(fallback)rows=bank.filter(x=>x.course===c&&(!t||x.topic===t));
     if(token!==generation)return;
     available=rows.filter(x=>Array.isArray(x.options)&&x.options.length===4&&Number.isInteger(x.correct_index)&&x.correct_index>=0&&x.correct_index<4);
     const n=available.length;
     availability.textContent=(n===1000?"At least 1,000":n)+" question"+(n===1?"":"s")+" available"+(fallback?" · built-in starter bank (database not connected)":"")+".";
     if(!n){availability.textContent+=" Choose another chapter or check back later.";return;}
     const max=Math.min(n,MAX_QUESTIONS);
     const amounts=[3,5,10,15,20,30,50,100].filter(x=>x<=max); if(!amounts.includes(max))amounts.push(max);
     amounts.sort((a,b)=>a-b);amounts.forEach(n=>count.add(new Option(String(n),String(n))));
     count.value=String(Math.min(n,5));if(!count.value)count.selectedIndex=0;
     count.disabled=false;start.disabled=false;refreshMode();
   }catch(e){if(token===generation){availability.textContent="Question bank could not load. Change chapter or refresh to retry.";available=[];}}
 }
 const shuffle=x=>{const a=x.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a};
 course.onchange=()=>{fillTopics();load()};topic.onchange=load;mode.onchange=refreshMode;count.onchange=refreshMode;
 refreshMode();load();
 setup.onsubmit=async e=>{
   e.preventDefault();if(start.disabled||!available.length)return;
   const n=Number(count.value);if(!Number.isInteger(n)||n<1||n>MAX_QUESTIONS||n>available.length)return;
   start.disabled=true;const token=generation,c=course.value,t=topic.value,m=mode.value;
   let owner=null;
   try{owner=(await A?.verifiedUser())?.id||null}catch{}
   if(token!==generation)return;
   const questions=shuffle(available).slice(0,n).map(q=>{
     const indexed=shuffle(q.options.map((text,index)=>({text,index})));
     return {...q,options:indexed.map(o=>o.text),correct_index:indexed.findIndex(o=>o.index===q.correct_index)};
   });
   const now=Date.now();
   state={course:c,topic:t,mode:m,questions,answers:Array(questions.length).fill(null),index:0,started:now,deadline:now+120000*questions.length,owner,done:false};
   setup.hidden=true;result.hidden=true;session.hidden=false;render();
   if(m==="test"){clearInterval(timer);timer=setInterval(tick,250);tick();}
 };
 function tick(){
   if(!state||state.done||state.mode!=="test")return;
   const left=Math.max(0,Math.ceil((state.deadline-Date.now())/1000));
   const clock=$("#ct-clock");
   if(clock){clock.textContent=Math.floor(left/60)+":"+String(left%60).padStart(2,"0");clock.classList.toggle("ct-urgent",left<=30);}
   if(left===0)finish(true);
 }
 function render(){
   if(!state||state.done)return;
   const s=state,q=s.questions[s.index],answer=s.answers[s.index],reveal=s.mode==="practice"&&answer!==null;
   session.replaceChildren();
   const header=el("div",null,"ct-top");
   header.append(el("h2",(s.topic||"Mixed chapters")+" · "+(s.mode==="test"?"Timed test":"Practice")));
   if(s.mode==="test"){const time=el("strong","","ct-clock");time.id="ct-clock";time.setAttribute("aria-label","Time remaining");header.append(time);}
   session.append(header,el("p","Question "+(s.index+1)+" of "+s.questions.length+" · "+s.answers.filter(a=>a!==null).length+" answered","ct-muted"));
   const palette=el("div",null,"ct-palette");
   s.questions.forEach((_,idx)=>{const b=button(String(idx+1),()=>{s.index=idx;render()},"ct-number");b.classList.toggle("answered",s.answers[idx]!==null);b.classList.toggle("current",idx===s.index);b.setAttribute("aria-label","Question "+(idx+1)+(s.answers[idx]!==null?", answered":""));if(idx===s.index)b.setAttribute("aria-current","step");palette.append(b)});
   session.append(palette,el("p",q.topic,"ct-muted"),el("h3",q.prompt,"ct-question"));
   const options=el("div",null,"ct-options");
   q.options.forEach((v,i)=>{
     const b=button(String.fromCharCode(65+i)+". "+v,()=>{if(s.done||(s.mode==="practice"&&s.answers[s.index]!==null))return;if(s.mode==="test"&&Date.now()>=s.deadline){finish(true);return;}s.answers[s.index]=i;render()},"ct-option");
     b.setAttribute("aria-pressed",String(answer===i));if(answer===i)b.classList.add("selected");
     if(reveal){b.disabled=true;if(i===q.correct_index)b.classList.add("correct");if(answer===i&&answer!==q.correct_index)b.classList.add("wrong");}
     options.append(b)
   });
   session.append(options);
   if(reveal){const feedback=el("div",null,"ct-feedback");feedback.append(el("strong",answer===q.correct_index?"Correct!":"Not quite. Correct answer: "+q.options[q.correct_index]),el("p",q.explanation));feedback.setAttribute("role","status");session.append(feedback);}
   const nav=el("div",null,"ct-actions");
   const prev=button("Previous",()=>{s.index--;render()},"ct-secondary");prev.disabled=s.index===0;
   const next=button("Next",()=>{s.index++;render()},"ct-secondary");next.disabled=s.index===s.questions.length-1;
   nav.append(prev,next,button(s.mode==="test"?"Submit test":"Finish practice",()=>{const remaining=s.answers.filter(a=>a===null).length;if(remaining&&!confirm("You have "+remaining+" unanswered question(s). Finish now?"))return;finish(false)}));
   session.append(nav,button("Exit session",()=>{if(confirm("Exit without saving this session?"))reset()},"ct-secondary"));
   tick();
 }
 function reset(){clearInterval(timer);state=null;session.hidden=true;result.hidden=true;setup.hidden=false;start.disabled=!available.length;}
 async function save(s,score,duration,status){
   if(!s.owner||!api){status.textContent="Guest session — result is not stored in a student account.";return;}
   try{
     const user=await A.verifiedUser();if(user?.id!==s.owner){status.textContent="Account changed or signed out. Result not saved.";return;}
     const base={id:s.attemptId,user_id:s.owner,course:s.course,score,total:s.questions.length};
     let r=await api.from("student_quiz_attempts").insert({...base,topic:s.topic||null,attempt_mode:s.mode,duration_seconds:duration});
     if(missingColumn(r.error)){r=await api.from("student_quiz_attempts").insert(base);if(!r.error){status.textContent="Score saved. Chapter and test details require the database update.";return;}}
     if(r.error)throw r.error;status.textContent="Result saved to your student dashboard.";
   }catch{status.textContent="Result could not be confirmed as saved. Your score and solutions are still shown.";}
 }
 function finish(auto){
   const s=state;if(!s||s.done)return;s.done=true;clearInterval(timer);
   s.attemptId=crypto.randomUUID();const elapsed=Math.min(36000,Math.floor(Math.max(0,Math.min(Date.now(),s.mode==="test"?s.deadline:Date.now())-s.started)/1000));
   const score=s.questions.reduce((n,q,i)=>n+(s.answers[i]===q.correct_index?1:0),0), unanswered=s.answers.filter(x=>x===null).length;
   session.hidden=true;result.hidden=false;result.replaceChildren(el("h2",auto?"Time is up — test submitted":"Your result"),el("p",s.topic||"Mixed chapters","ct-muted"),el("div",score+" / "+s.questions.length,"ct-score"),el("p",Math.round(score/s.questions.length*100)+"% · "+score+" correct · "+(s.questions.length-score-unanswered)+" incorrect · "+unanswered+" unanswered"));
   const status=el("p","Saving result…","ct-muted");status.setAttribute("role","status");result.append(status);
   const actions=el("div",null,"ct-actions");actions.append(button("Start another session",reset));const dash=el("a","Student dashboard →","ct-secondary");dash.href="dashboard.html";actions.append(dash);result.append(actions,el("h3","Review all solutions"));
   s.questions.forEach((q,i)=>{const d=el("details",null,"ct-review");const a=s.answers[i];d.append(el("summary",(i+1)+". "+q.prompt+" — "+(a===null?"Unanswered":a===q.correct_index?"Correct":"Incorrect")),el("p","Your answer: "+(a===null?"Not answered":q.options[a])),el("p","Correct answer: "+q.options[q.correct_index]),el("p",q.explanation));result.append(d);});
   save(s,score,elapsed,status);
   result.scrollIntoView({block:"start",behavior:"smooth"});
 }
})();
