"use strict";
(()=>{
  const E=window.AcademyReviewEngine,deck=window.AcademyFlashcards||[],A=window.AcademyStudent,api=A?.api,$=id=>document.getElementById(id);
  const known=new Set(deck.map(c=>c.id)),course=$("flash-course"),topic=$("flash-topic"),mode=$("flash-mode"),limit=$("flash-limit");
  const table="academy_flashcard_progress",columns="student_id,card_id,rating,interval_days,last_reviewed_on,due_on,review_count";
  const ratings=Array.from(document.querySelectorAll("[data-rating]"));
  const formatDate=new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  const dateLabel=d=>formatDate.format(new Date(d+"T00:00:00Z"));
  const label=r=>r[0].toUpperCase()+r.slice(1);
  const el=(tag,t,cls)=>{const el=document.createElement(tag);if(t!=null)el.textContent=String(t);if(cls)el.className=cls;return el;};
  const title=$("flash-account-title"),accountText=$("flash-account-text"),refresh=$("flash-refresh"),login=$("flash-login"),dashboard=$("flash-dashboard");
  let progress=new Map(),owner=null,expectedId=null,access="checking",generation=0,active=null,busy=false;
  function bar(id,n,total){const e=$(id),value=total?Math.round(n/total*100):0;e.style.width=value+"%";e.parentElement.setAttribute("aria-valuenow",String(value));}
  function currentCards(){return E.select(deck,course.value,topic.value);}
  function updateTopics(){
    const current=topic.value;topic.replaceChildren();const all=el("option","All chapters");all.value="all";topic.append(all);
    const seen=new Set();
    for(const c of E.select(deck,course.value)){
      const key=c.course+"|"+c.topic;if(seen.has(key))continue;seen.add(key);
      const option=el("option",(course.value==="jee"?(c.course==="class11"?"Class 11 · ":"Class 12 · "):"")+c.topic);option.value=key;topic.append(option);
    }
    topic.value=seen.has(current)?current:"all";
  }
  function updateSchedule(cards,date){
    const list=$("flash-list"),frag=document.createDocumentFragment();
    if(!cards.length){const tr=el("tr"),td=el("td","No cards in the selected chapter.");td.colSpan=3;tr.append(td);frag.append(tr);}
    for(const card of cards){
      const p=progress.get(card.id),tr=el("tr"),name=el("td",card.title);name.append(el("small",E.courseNames[card.course]+" · "+card.topic));
      const rating=el("td",p?label(p.rating):"New"),due=el("td",p?(p.due_on<=date?"Due · ":"")+dateLabel(p.due_on):"Not reviewed");
      if(p&&p.due_on<=date)tr.className="flash-overdue";tr.append(name,rating,due);frag.append(tr);
    }
    list.replaceChildren(frag);
  }
  function avail(){
    const cards=currentCards(),date=E.today(),n=E.counts(cards,progress,date);
    $("flash-due").textContent=String(n.due);$("flash-new").textContent=String(n.new);$("flash-hard-count").textContent=String(n.hard);$("flash-reviewed").textContent=n.reviewed+" / "+n.total;
    $("flash-coverage").textContent=n.reviewed+" of "+n.total+" cards reviewed · "+n.reviews+" total reviews"+(access==="cloud"?"":" this session");
    bar("flash-progress-bar",n.reviewed,n.total);updateSchedule(cards,date);
    const all=E.queue(cards,progress,mode.value,date,"all"),q=E.queue(cards,progress,mode.value,date,limit.value==="all"?"all":Number(limit.value));
    $("flash-available").textContent=q.length?all.length+" matching cards · "+q.length+" selected for this session.":mode.value==="due"?"No cards are due or new. Choose Review any card for extra practice.":mode.value==="hard"?"No cards currently rated Hard in this deck.":"No cards match the selected chapter.";
    $("flash-start").disabled=access==="checking"||!q.length;
    for(const input of [course,topic,mode,limit])input.disabled=access==="checking";
  }
  function setAccount(kind,message){
    access=kind;title.textContent=kind==="cloud"?"Signed in · private cloud progress":kind==="checking"?"Checking account…":kind==="sync-error"?"Cloud saving unavailable":"Guest practice";
    accountText.textContent=message|| (kind==="cloud"?"Your ratings and review dates are saved to your own student account.":kind==="checking"?"Checking your sign-in and review records.":kind==="sync-error"?"Review in this session only. Retry sync before expecting saved progress.":"No account required. Ratings last only until the page is refreshed or closed.");
    login.hidden=kind==="cloud"||kind==="checking"||!!owner;dashboard.hidden=!owner;refresh.hidden=kind==="checking"||(kind==="guest"&&!api);
    refresh.textContent=kind==="cloud"?"Refresh progress":"Retry sync";refresh.disabled=busy||!!active;
  }
  function hideSession(){
    active=null;busy=false;$("flash-session").hidden=true;$("flash-setup").hidden=false;$("flash-card").hidden=false;$("flash-finished").hidden=true;
    $("flash-answer-box").hidden=true;$("flash-rating-box").hidden=true;$("flash-reveal").hidden=false;$("flash-prompt").textContent="";$("flash-note").textContent="";$("flash-save-status").textContent="";
    if(window.AcademyMath)window.AcademyMath.setText($("flash-answer"),"");else $("flash-answer").textContent="";
    refresh.disabled=false;
  }
  function invalidate(){generation++;owner=null;progress=new Map();hideSession();$("flash-list").replaceChildren();}
  function guest(message){invalidate();expectedId=null;setAccount("guest",message);avail();}
  function showSyncError(message){progress=new Map();setAccount("sync-error",message+" You can practise in this page session, but nothing will be saved to your account until sync works.");avail();}
  function missingSchema(err){return ["42P01","PGRST205","PGRST204","42501"].includes(err?.code)||/schema cache|does not exist|permission denied/i.test(err?.message||"");}
  async function refreshAuth(){
    invalidate();const token=generation;setAccount("checking");avail();
    if(!api){guest("Student sync could not load (for example, offline). Public cards work in this page session only.");return;}
    try{
      const session=await api.auth.getSession();if(token!==generation)return;
      if(session.error)throw session.error;
      expectedId=session.data?.session?.user?.id||null;
      if(!expectedId){guest();return;}
      const verified=await api.auth.getUser();if(token!==generation)return;
      if(verified.error||!verified.data?.user?.id||verified.data.user.id!==expectedId)throw verified.error||Error("Account not verified");
      const user=verified.data.user;owner=user.id;
      const preferred=A.courseOf?.(user);if(preferred&&Object.hasOwn(E.courseNames,preferred)){course.value=preferred;updateTopics();}
      const res=await api.from(table).select(columns).eq("student_id",owner).limit(100);
      if(token!==generation||owner!==user.id)return;
      if(res.error){showSyncError(missingSchema(res.error)?"Flashcard database setup is not ready. Ask the academy administrator to run student-flashcards-setup.sql.":"Could not load saved reviews. Check your connection or retry sync.");return;}
      if(!Array.isArray(res.data))throw Error("Invalid review response.");
      progress=E.progressMap(res.data,known,owner);setAccount("cloud");avail();
    }catch(err){if(token!==generation)return;showSyncError("Could not verify or load your account's flashcard progress.");}
  }
  function setControls(){
    $("flash-exit").disabled=busy;refresh.disabled=busy||!!active;
    for(const b of ratings)b.disabled=busy||!active?.revealed;
    $("flash-reveal").disabled=busy;
  }
  function current(){return active?.cards[active.index];}
  function renderCard(){
    if(!active)return;const q=current(),p=q?progress.get(q.id):null;
    $("flash-save-status").textContent="";
    $("flash-session-progress").textContent=q?"Card "+(active.index+1)+" of "+active.cards.length+" · "+active.completed+" reviewed":active.completed+" of "+active.cards.length+" cards reviewed";
    bar("flash-session-bar",active.completed,active.cards.length);
    if(!q){
      $("flash-card").hidden=true;$("flash-finished").hidden=false;$("flash-finished-summary").textContent=active.completed+" cards reviewed: "+active.tally.hard+" Hard · "+active.tally.medium+" Medium · "+active.tally.easy+" Easy.";
      const dates=active.cards.map(c=>progress.get(c.id)?.due_on).filter(Boolean).sort();
      $("flash-finished-next").textContent=(dates.length?"Next scheduled date in this session: "+dateLabel(dates[0])+". ":"")+(access==="cloud"?"Saved to your student account.":"Session-only progress; it will not carry over to a refresh.");
      setControls();return;
    }
    active.revealed=false;$("flash-card").hidden=false;$("flash-finished").hidden=true;
    $("flash-meta").textContent=E.courseNames[q.course]+" · "+q.topic+(p?" · Last rated "+label(p.rating):" · New card");
    $("flash-prompt").textContent=q.prompt;$("flash-answer-box").hidden=true;$("flash-rating-box").hidden=true;$("flash-reveal").hidden=false;
    if(window.AcademyMath)window.AcademyMath.setText($("flash-answer"),"");else $("flash-answer").textContent="";
    $("flash-note").textContent="";setControls();$("flash-prompt").focus();
  }
  function start(){
    if(busy||access==="checking")return;
    const cards=E.queue(currentCards(),progress,mode.value,E.today(),limit.value==="all"?"all":Number(limit.value));
    if(!cards.length){avail();return;}
    active={cards,index:0,completed:0,tally:{hard:0,medium:0,easy:0},revealed:false};$("flash-setup").hidden=true;$("flash-session").hidden=false;renderCard();
  }
  function reveal(){
    const c=current();if(!c||busy||active.revealed)return;
    active.revealed=true;$("flash-answer-box").hidden=false;$("flash-rating-box").hidden=false;$("flash-reveal").hidden=true;
    if(c.latex&&window.AcademyMath)window.AcademyMath.setText($("flash-answer"),"\\["+c.latex+"\\]",c.answer);
    else $("flash-answer").textContent=c.answer;
    $("flash-note").textContent=c.note;
    for(const r of E.ratings){const n=E.interval(progress.get(c.id),r);$("flash-"+r+"-date").textContent=n===1?"Tomorrow":"In "+n+" days";}
    setControls();
  }
  async function rate(rating){
    const card=current(),session=active,token=generation,id=owner;
    if(!card||!session.revealed||busy||!E.ratings.includes(rating))return;
    busy=true;setControls();
    const newRow=E.schedule(card.id,progress.get(card.id),rating);
    try{
      let saved=newRow;
      if(access==="cloud"){
        $("flash-save-status").textContent="Saving your review…";
        const res=await api.from(table).upsert({...newRow,student_id:id},{onConflict:"student_id,card_id"}).select(columns).single();
        if(token!==generation||active!==session||owner!==id)return;
        if(res.error)throw res.error;
        saved=E.trustedRow(res.data,known,id);if(!saved||saved.card_id!==card.id||saved.rating!==rating)throw Error("Review was not confirmed.");
      }
      if(token!==generation||active!==session)return;
      progress.set(card.id,saved);session.tally[rating]++;session.completed++;session.index++;busy=false;avail();renderCard();
    }catch(err){if(token===generation&&active===session){$("flash-save-status").textContent="Could not confirm your review was saved. Recheck your connection and select a rating again to retry.";}}
    finally{if(token===generation&&active===session){busy=false;setControls();}}
  }
  function returnToSetup(){if(busy)return;hideSession();avail();}
  course.addEventListener("change",()=>{updateTopics();avail();});
  topic.addEventListener("change",avail);mode.addEventListener("change",avail);limit.addEventListener("change",avail);
  $("flash-start").addEventListener("click",start);$("flash-reveal").addEventListener("click",reveal);$("flash-exit").addEventListener("click",returnToSetup);$("flash-back").addEventListener("click",returnToSetup);
  ratings.forEach(b=>b.addEventListener("click",()=>rate(b.dataset.rating)));
  refresh.addEventListener("click",()=>{if(!active&&!busy)refreshAuth();});
  if(api)api.auth.onAuthStateChange((event,session)=>{
    if(event==="INITIAL_SESSION")return;
    const id=session?.user?.id||null;
    if(event==="SIGNED_OUT"){guest("Signed out. Account progress is cleared from this page; guest ratings are session-only.");return;}
    if(id&&id!==expectedId){
      expectedId=id;invalidate();setAccount("checking");avail();
      const token=generation;setTimeout(()=>{if(token===generation)refreshAuth();},0);
    }
  });
  updateTopics();refreshAuth();
})();
