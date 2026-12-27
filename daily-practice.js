"use strict";
(() => {
  const DAY_MS=86400000,IST_MS=19800000,DAILY=10,PAGE=500,CAP=3000;
  const dayIndex=(now=Date.now())=>Math.floor((now+IST_MS)/DAY_MS);
  const dateKey=day=>new Date(day*DAY_MS).toISOString().slice(0,10);
  const topicFor=day=>"DPP · "+dateKey(day);
  const cmp=(a,b)=>a<b?-1:a>b?1:0;
  function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
  function rank(values,seed,key=x=>x){return [...values].sort((a,b)=>hash(seed+"|"+key(a))-hash(seed+"|"+key(b))||cmp(key(a),key(b)));}
  function selectDaily(rows,course,day){
    const groups=new Map(),seen=new Set();
    for(const q of rows){if(typeof q.id!=="string"||typeof q.topic!=="string"||seen.has(q.id))continue;seen.add(q.id);if(!groups.has(q.topic))groups.set(q.topic,[]);groups.get(q.topic).push(q);}
    const topics=rank([...groups.keys()],course+"|chapter"),queues=topics.map(t=>rank(groups.get(t),course+"|"+t,q=>q.id));
    // Interleave chapter pools so the daily rotation spans chapters as the bank permits.
    const cycle=[];for(let i=0;i<Math.max(0,...queues.map(q=>q.length));i++)for(const q of queues)if(q[i])cycle.push(q[i]);
    if(!cycle.length)return [];
    const n=Math.min(DAILY,cycle.length),start=((day*DAILY)%cycle.length+cycle.length)%cycle.length;
    return Array.from({length:n},(_,j)=>cycle[(start+j)%cycle.length].id);
  }
  function mixOptions(q,course,day){
    if(typeof q.prompt!=="string"||typeof q.topic!=="string"||!Array.isArray(q.options)||q.options.length!==4||q.options.some(x=>typeof x!=="string")||!Number.isInteger(q.correct_index)||q.correct_index<0||q.correct_index>3)throw Error("Invalid question.");
    const order=rank([0,1,2,3],course+"|"+day+"|"+q.id,x=>String(x));
    return {...q,options:order.map(i=>q.options[i]),correct_index:order.indexOf(q.correct_index)};
  }
  function grade(questions,answers){
    let correct=0,incorrect=0,skipped=0;const wrong=[];
    questions.forEach((q,i)=>{const a=answers[i];if(a===null||a===undefined)skipped++;else if(a===q.correct_index)correct++;else{incorrect++;wrong.push(q.id);}});
    return {correct,incorrect,skipped,wrong,total:questions.length};
  }
  async function attemptId(owner,course,day,crypt=globalThis.crypto){
    // Deterministic private attempt key: database PK prevents concurrent duplicate daily scores.
    const bytes=new Uint8Array(await crypt.subtle.digest("SHA-256",new TextEncoder().encode("academy-dpp-v1|"+owner+"|"+course+"|"+dateKey(day)))).slice(0,16);
    bytes[6]=(bytes[6]&15)|128;bytes[8]=(bytes[8]&63)|128;
    const s=[...bytes].map(x=>x.toString(16).padStart(2,"0")).join("");
    return [s.slice(0,8),s.slice(8,12),s.slice(12,16),s.slice(16,20),s.slice(20)].join("-");
  }
  if(typeof module==="object"&&module.exports){module.exports={dayIndex,dateKey,topicFor,selectDaily,mixOptions,grade,attemptId};return;}
  const A=window.AcademyStudent,api=A?.api,R=window.AcademyRevision,$=id=>document.getElementById(id);
  const setup=$("dpp-setup"),course=$("dpp-course"),start=$("dpp-start"),retry=$("dpp-retry"),status=$("dpp-status"),date=$("dpp-date"),count=$("dpp-count"),account=$("dpp-account"),history=$("dpp-history"),historyList=$("dpp-history-list"),session=$("dpp-session"),result=$("dpp-result");
  if(!setup)return;
  const node=(tag,t,cls)=>{const e=document.createElement(tag);if(t!==undefined){if(window.AcademyMath)window.AcademyMath.setText(e,t);else e.textContent=t;}if(cls)e.className=cls;return e;};
  const btn=(t,fn,cls="btn outline")=>{const b=node("button",t,cls);b.type="button";b.addEventListener("click",fn);return b;};
  const link=(t,href,cls="btn outline")=>{const a=node("a",t,cls);a.href=href;return a;};
  const pretty=day=>new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(day*DAY_MS));
  let bank=null,gen=0,hgen=0,starting=false,s=null,todaySaved=false,requestedDay=null;
  function updateStart(){
    start.disabled=starting||!bank?.ids.length||bank.course!==course.value;
    start.textContent=todaySaved?"Practise today's DPP again":"Start today's DPP";
  }
  async function loadBank(){
    const key=++gen,c=course.value,day=dayIndex();requestedDay=day;
    bank=null;start.disabled=true;retry.hidden=true;date.textContent=pretty(day)+" · IST";count.textContent="—";status.textContent="Loading today's question set…";updateStart();
    if(!api){status.textContent="Question bank unavailable. Check your connection and retry.";retry.hidden=false;return;}
    try{
      const rows=[];let capped=false;
      for(let offset=0;offset<CAP;offset+=PAGE){
        const response=await api.from("academy_questions").select("id,topic").eq("course",c).eq("published",true).order("id").range(offset,offset+PAGE-1);
        if(key!==gen)return;if(response.error)throw response.error;
        const fetched=response.data||[];rows.push(...fetched);
        if(fetched.length<PAGE)break;if(rows.length>=CAP)capped=true;
      }
      if(key!==gen)return;
      const ids=selectDaily(rows,c,day);
      if(dayIndex()!==day){loadBank();loadHistory();return;}
      bank={course:c,day,ids};
      count.textContent=String(ids.length);
      status.textContent=ids.length?ids.length+" question"+(ids.length===1?"":"s")+" selected for today from "+rows.length+(capped?"+":"")+" published question"+(rows.length===1?"":"s")+"."+(capped?" The rotating pool is limited to 3,000 questions.":""):"No published questions for this course yet. Try another course or check again after new questions are uploaded.";
      updateStart();
    }catch(e){if(key===gen){status.textContent="Could not load today's DPP. Please retry.";retry.hidden=false;updateStart();}}
  }
  function resetHistory(){
    ++hgen;todaySaved=false;historyList.replaceChildren();history.hidden=true;account.textContent="Checking sign-in status…";updateStart();
  }
  async function loadHistory(){
    resetHistory();const key=hgen,c=course.value,day=dayIndex();
    if(!api){account.textContent="Guest practice only while the account service is unavailable.";return;}
    try{
      const who=await A.verifiedUser();if(key!==hgen)return;
      if(!who){account.textContent="Guest mode: practise freely. Sign in before starting to save your first daily score.";return;}
      account.textContent="Signed in: only the first completed score for each course and day is saved. You can practise again anytime.";
      const {data,error}=await api.from("student_quiz_attempts").select("id,topic,score,total").eq("user_id",who.id).eq("course",c).eq("attempt_mode","practice").like("topic","DPP · %").order("created_at",{ascending:false}).limit(7);
      if(error)throw error;
      if(key!==hgen||(await A.verifiedUser())?.id!==who.id||key!==hgen)return;
      const rows=(data||[]).filter(x=>/^DPP · \d{4}-\d{2}-\d{2}$/.test(x.topic)&&Number.isInteger(x.score)&&Number.isInteger(x.total)&&x.total>0&&x.score>=0&&x.score<=x.total);
      todaySaved=rows.some(x=>x.topic===topicFor(day));history.hidden=false;
      if(todaySaved)account.textContent="Today's first score for this course is already saved. You can practise again without changing that score.";
      if(!rows.length)historyList.append(node("p","No daily scores yet. Finish today's DPP to begin.", "ct-muted"));
      for(const q of rows){const line=node("div",undefined,"dpp-history-row");line.append(node("span",q.topic.slice(6)),node("strong",q.score+" / "+q.total+" · "+Math.round(q.score/q.total*100)+"%"));historyList.append(line);}
      updateStart();
    }catch(e){if(key===hgen)account.textContent="Could not load your saved daily scores. Signed-in results will be checked when you finish.";}
  }
  function refresh(){loadBank();loadHistory();}
  course.addEventListener("change",refresh);retry.addEventListener("click",refresh);
  api?.auth.onAuthStateChange((event,authSession)=>{
    if(s&&!s.done&&s.owner&&authSession?.user?.id!==s.owner)s.ownerInvalid=true;
    // Immediately clear private history on identity change; never show another account's score.
    if(!setup.hidden){resetHistory();setTimeout(loadHistory,0);}else{historyList.replaceChildren();history.hidden=true;++hgen;}
  });
  setup.addEventListener("submit",async e=>{
    e.preventDefault();if(starting||!bank?.ids.length||bank.course!==course.value)return;
    if(bank.day!==dayIndex()){refresh();return;}
    starting=true;const selected=bank;start.disabled=true;course.disabled=true;retry.hidden=true;start.textContent="Preparing today's questions…";
    try{
      const {data,error}=await api.from("academy_questions").select("id,topic,prompt,options,correct_index,explanation").eq("course",selected.course).eq("published",true).in("id",selected.ids);
      if(error)throw error;
      const byId=new Map((data||[]).map(q=>[q.id,q]));
      if(selected.ids.some(id=>!byId.has(id)))throw Error("Question bank changed.");
      const questions=selected.ids.map(id=>mixOptions(byId.get(id),selected.course,selected.day));
      const owner=(await A.verifiedUser())?.id||null;
      s={course:selected.course,day:selected.day,questions,owner,ownerInvalid:false,index:0,answers:Array(questions.length).fill(null),locked:false,pending:null,begun:Date.now(),done:false};
      setup.hidden=true;result.hidden=true;session.hidden=false;renderSession();session.scrollIntoView({block:"start"});
    }catch(e){status.textContent="Could not start today's DPP. Check your connection or reload the question set.";retry.hidden=false;}
    finally{starting=false;course.disabled=false;updateStart();}
  });
  function renderSession(){
    if(!s||s.done)return;
    const q=s.questions[s.index],n=s.questions.length,i=s.index;
    session.replaceChildren();const title=node("div",undefined,"dpp-heading");
    title.append(node("h2","Daily Practice Problems"),node("span",pretty(s.day)+" · IST","dpp-date"));
    const bar=node("div",undefined,"dpp-progress"),fill=node("div");fill.style.width=((i+(s.locked?1:0))/n*100)+"%";bar.append(fill);
    bar.setAttribute("role","progressbar");bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(n));bar.setAttribute("aria-valuenow",String(i+(s.locked?1:0)));bar.setAttribute("aria-label","Questions reviewed");
    session.append(title,node("p",A.courseNames[s.course]+" · Question "+(i+1)+" of "+n+" · "+q.topic,"ct-muted"),bar,node("div",q.prompt,"mock-question"));
    const choices=node("div"),buttons=[];
    q.options.forEach((option,j)=>{
      let cls="mock-option dpp-option";
      if(s.locked){if(j===q.correct_index)cls+=" correct";else if(s.answers[i]===j)cls+=" wrong";}
      else if(s.pending===j)cls+=" selected";
      const b=btn("",()=>{if(s.locked||s.done)return;s.pending=j;for(let k=0;k<buttons.length;k++){buttons[k].classList.toggle("selected",k===j);buttons[k].setAttribute("aria-pressed",String(k===j));}check.disabled=false;},cls);
      b.append(node("span","ABCD"[j]+".","mock-letter"),node("span",option));b.disabled=s.locked;b.setAttribute("aria-pressed",String((s.locked?s.answers[i]:s.pending)===j));buttons.push(b);choices.append(b);
    });
    session.append(choices);
    if(window.AcademyReport)session.append(window.AcademyReport.link(q,"dpp"));
    const actions=node("div",undefined,"mock-btn-row");
    const check=btn("Check answer",()=>{if(s.done||s.locked||s.pending===null)return;s.answers[i]=s.pending;s.locked=true;renderSession();},"btn navy");
    check.disabled=s.pending===null;
    if(s.locked){
      const a=s.answers[i],correct=a===q.correct_index,feedback=node("div",undefined,"dpp-feedback");feedback.setAttribute("role","status");
      feedback.append(node("h3",correct?"Correct!":a===null?"Question skipped":"Not quite. Review the solution.",correct?"mock-correct":a===null?"mock-unanswered":"mock-wrong"),node("p","Correct answer: "+q.options[q.correct_index],"mock-correct"),node("p",q.explanation||"No explanation provided."));
      session.append(feedback);
      actions.append(btn(i===n-1?"Finish DPP":"Next question",()=>{if(s.done||!s.locked)return;if(i===n-1)finish();else{s.index++;s.pending=null;s.locked=false;renderSession();}},"btn navy"));
    }else{
      actions.append(check,btn("Skip & see solution",()=>{if(s.done||s.locked)return;s.answers[i]=null;s.locked=true;renderSession();}));
    }
    session.append(actions);
  }
  function finish(){
    if(!s||s.done||!s.locked||s.index!==s.questions.length-1)return;
    s.done=true;const done=s,stats=grade(done.questions,done.answers),elapsed=Math.min(36000,Math.max(0,Math.round((Date.now()-done.begun)/1000)));
    renderResult(done,stats);saveResult(done,stats,elapsed);
  }
  function renderResult(done,stats){
    session.hidden=true;result.hidden=false;result.replaceChildren();
    const title=node("div",undefined,"dpp-heading");title.append(node("h2","DPP complete"),node("span",pretty(done.day)+" · IST","dpp-date"));
    result.append(title,node("p",A.courseNames[done.course],"ct-muted"));
    const grid=node("div",undefined,"mock-stats");
    for(const [name,value] of [["Score",stats.correct+" / "+stats.total],["Correct",stats.correct],["Incorrect",stats.incorrect],["Skipped",stats.skipped]]){const box=node("div",undefined,"mock-stat");box.append(node("span",name),node("strong",String(value)));grid.append(box);}
    done.saveBox=node("div","Checking saved score…","mock-save");done.saveBox.setAttribute("role","status");
    result.append(grid,node("p","Accuracy: "+Math.round(stats.correct/stats.total*100)+"% · +1 for correct, no negative marks.","ct-muted"),done.saveBox);
    const actions=node("div",undefined,"mock-actions");actions.append(btn("Back to daily practice",()=>{s=null;result.hidden=true;setup.hidden=false;setup.scrollIntoView({block:"start"});refresh();},"btn navy"),link("Revision notebook","student-revision.html"),link("Student dashboard","dashboard.html"));
    result.append(actions,node("h3","Review all solutions"));
    done.questions.forEach((q,i)=>{const a=done.answers[i],state=a===null?"Skipped":a===q.correct_index?"Correct":"Incorrect";const details=node("details",undefined,"mock-review");
      details.append(node("summary",(i+1)+". "+q.prompt+" — "+state),node("p","Chapter: "+q.topic,"ct-muted"),node("p","Your answer: "+(a===null?"Skipped":q.options[a]),a===q.correct_index?"mock-correct":a===null?"mock-unanswered":"mock-wrong"),node("p","Correct answer: "+q.options[q.correct_index],"mock-correct"),node("p",q.explanation||"No explanation provided."));if(window.AcademyReport)details.append(window.AcademyReport.link(q,"dpp"));result.append(details);
    });
    result.scrollIntoView({block:"start"});
  }
  async function lookup(owner,c,id){
    const {data,error}=await api.from("student_quiz_attempts").select("id,score,total").eq("user_id",owner).eq("course",c).eq("id",id).limit(1);
    if(error)throw error;return data?.[0]||null;
  }
  async function saveResult(done,stats,elapsed){
    if(!done.owner){done.saveBox.textContent="Guest DPP complete. No scores or revision records were saved.";return;}
    if(done.ownerInvalid){done.saveBox.textContent="Account changed during this session. Score not saved.";return;}
    const verify=async()=>{if((await A.verifiedUser())?.id!==done.owner)throw Error("Account changed.");};
    try{
      await verify();
      const id=await attemptId(done.owner,done.course,done.day);
      const existing=await lookup(done.owner,done.course,id);
      await verify();
      if(existing){done.saveBox.textContent="Today's first score remains "+existing.score+" / "+existing.total+". This practice repeat was not saved.";return;}
      const {error}=await api.from("student_quiz_attempts").insert({id,user_id:done.owner,course:done.course,topic:topicFor(done.day),attempt_mode:"practice",score:stats.correct,total:stats.total,duration_seconds:elapsed});
      if(error){
        if(error.code==="23505"){
          const prior=await lookup(done.owner,done.course,id);await verify();
          if(prior){done.saveBox.textContent="Today's first score remains "+prior.score+" / "+prior.total+". This practice repeat was not saved.";return;}
        }throw error;
      }
      await verify();
      done.saveBox.textContent="Your first daily score has been saved to your student dashboard.";
    }catch(e){done.saveBox.textContent="Could not confirm that your daily score was saved. Check your dashboard or try again.";return;}
    if(stats.wrong.length){
      try{if(!R)throw Error("Revision unavailable.");await R.missed(done.owner,stats.wrong);done.saveBox.textContent+=" Incorrect questions added to revision notebook.";}
      catch(e){done.saveBox.textContent+=" Incorrect questions could not be saved for revision.";}
    }
  }
  (async()=>{try{const who=await A?.verifiedUser();if(who)course.value=A.courseOf(who);}catch{}refresh();})();
  setInterval(()=>{if(!setup.hidden&&!starting&&requestedDay!==dayIndex())refresh();},30000);
})();
