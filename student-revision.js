"use strict";
(() => {
  const A=window.AcademyStudent,api=A?.api,R=window.AcademyRevision,$=s=>document.querySelector(s);
  const content=$("#rv-content"),status=$("#rv-status"),library=$("#rv-library"),session=$("#rv-session"),question=$("#rv-question"),filter=$("#rv-filter"),course=$("#rv-course");
  const el=(tag,t,cls)=>{const e=document.createElement(tag);if(t!=null){if(window.AcademyMath)window.AcademyMath.setText(e,t);else e.textContent=String(t);}if(cls)e.className=cls;return e;};
  const btn=(t,fn,cls="ct-secondary")=>{const b=el("button",t,cls);b.type="button";b.onclick=fn;return b;};
  let owner=null,items=[],limited=false,hidden=0,token=0,ended=false,page=0,filtered=[],view=null,queue=[],index=0,answeredCount=0,busy=false;
  const PAGE=8;
  const message=(t,k="info")=>{status.textContent=t;status.dataset.kind=k;status.hidden=!t;};
  const flags=q=>{const box=el("div",null,"rv-flags");if(q.bookmarked)box.append(el("span","Bookmarked","rv-flag"));if(q.review)box.append(el("span","Needs revision","rv-flag review"));return box;};
  const meta=q=>(A.courseNames[q.course]||q.course)+" · "+q.topic;
  function clear(){items=[];filtered=[];queue=[];view=null;content.hidden=true;$("#rv-list").replaceChildren();question.replaceChildren();$("#rv-book-count").textContent="—";$("#rv-review-count").textContent="—";$("#rv-match").textContent="";$("#rv-scope").textContent="";$("#rv-page").textContent="";}
  function signOut(){ended=true;token++;owner=null;clear();location.replace("login.html");}
  function counts(){
    $("#rv-book-count").textContent=items.filter(q=>q.bookmarked).length;$("#rv-review-count").textContent=items.filter(q=>q.review).length;
    $("#rv-scope").textContent=(limited?"Showing the newest 1,000 records from each saved list. ":"")+(hidden?hidden+" saved question(s) are unavailable because they are no longer published or valid.":"");
  }
  function renderList(){
    if(ended||!owner)return;counts();library.hidden=false;session.hidden=true;view=null;
    filtered=items.filter(x=>(x.bookmarked||x.review)&&(filter.value==="all"||x[filter.value])&&(course.value==="all"||x.course===course.value));
    const max=Math.max(0,Math.ceil(filtered.length/PAGE)-1);page=Math.min(max,Math.max(0,page));
    const list=$("#rv-list");list.replaceChildren();$("#rv-start").disabled=!filtered.length;
    $("#rv-match").textContent=filtered.length+" matching question"+(filtered.length===1?"":"s");
    if(!filtered.length){list.append(el("p","No questions in this list yet. Bookmark a question during practice or finish a session with an incorrect answer.","empty-state"));}
    for(const q of filtered.slice(page*PAGE,(page+1)*PAGE)){
      const row=el("article",null,"rv-card"),col=el("div");col.append(el("span",meta(q),"rv-meta"),el("h3",q.prompt),flags(q));
      row.append(col,btn("Revise →",()=>begin([q]),"btn navy"));list.append(row);
    }
    $("#rv-prev").disabled=page===0;$("#rv-next").disabled=page>=max;
    $("#rv-page").textContent=filtered.length?(page*PAGE+1)+"–"+Math.min((page+1)*PAGE,filtered.length)+" of "+filtered.length:"0 questions";
  }
  function begin(qs){queue=qs.slice();index=0;answeredCount=0;library.hidden=true;session.hidden=false;openQuestion();}
  function openQuestion(){
    if(ended||!owner)return;
    const q=queue[index];if(!q){view=null;question.replaceChildren(el("h2","Revision session complete"),el("p",answeredCount+" question"+(answeredCount===1?"":"s")+" answered. These answers are for revision and do not change your saved test scores."),btn("Back to saved questions",renderList,"btn navy"));return;}
    const order=[0,1,2,3];for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
    view={q,order,answer:null,notice:"",failed:false,failedFlag:null};renderQuestion();
  }
  async function changeFlag(v,name,newValue){
    if(busy||ended||!owner||view!==v)return;
    busy=true;v.failed=false;v.failedFlag=null;v.notice="Saving…";renderQuestion();
    const id=owner;
    try{
      await (name==="bookmarked"?R.setBookmark:R.setReview)(id,v.q.id,newValue);
      if(ended||owner!==id||view!==v)return;
      v.q[name]=newValue;v.notice=name==="bookmarked"?(newValue?"Bookmark saved.":"Bookmark removed."):(newValue?"Added to your revision list.":"Removed from your revision list.");
      counts();
    }catch(e){if(!ended&&owner===id&&view===v){v.notice="Could not save the change. Please try again.";v.failed=true;v.failedFlag=name;}}
    finally{busy=false;if(!ended&&view===v)renderQuestion();}
  }
  async function checkAnswer(v){
    const correct=v.answer===v.q.correct_index;
    if(correct&&!v.q.review){v.notice="Correct! No review entry needs clearing.";renderQuestion();return;}
    if(!correct&&v.q.review){v.notice="This question remains in your revision list.";renderQuestion();return;}
    await changeFlag(v,"review",!correct);
  }
  function renderQuestion(){
    if(!view||ended)return;const v=view,q=v.q,revealed=v.answer!==null;
    question.replaceChildren(el("p","Question "+(index+1)+" of "+queue.length,"rv-muted"),el("p",meta(q),"rv-meta"),flags(q),el("h2",q.prompt,"rv-question-title"));
    const actions=el("div",null,"rv-actions");
    const bookmark=btn(q.bookmarked?"★ Remove bookmark":"☆ Bookmark",()=>changeFlag(v,"bookmarked",!q.bookmarked));
    bookmark.disabled=busy;bookmark.setAttribute("aria-pressed",String(q.bookmarked));actions.append(bookmark);
    if(q.review){const remove=btn("Remove from review",()=>changeFlag(v,"review",false));remove.disabled=busy;actions.append(remove);}
    if(window.AcademyReport)actions.append(window.AcademyReport.link(q,"revision"));
    question.append(actions);
    const options=el("div",null,"ct-options");
    v.order.forEach((original,i)=>{
      const b=btn(String.fromCharCode(65+i)+". "+q.options[original],async()=>{
        if(busy||v.answer!==null||view!==v)return;v.answer=original;answeredCount++;await checkAnswer(v);
      },"ct-option");
      b.disabled=busy||revealed;b.setAttribute("aria-pressed",String(v.answer===original));
      if(revealed&&original===q.correct_index)b.classList.add("correct");
      if(revealed&&v.answer===original&&original!==q.correct_index)b.classList.add("wrong");options.append(b);
    });
    question.append(options);
    if(revealed){const fb=el("div",null,"ct-feedback");fb.append(el("strong",v.answer===q.correct_index?"Correct!":"Not quite. Correct answer: "+q.options[q.correct_index]),el("p",q.explanation));question.append(fb);}
    const result=el("p",v.notice,"rv-result rv-muted");result.setAttribute("role","status");question.append(result);
    if(v.failed&&v.failedFlag==="review"&&revealed){const retry=btn("Retry saving review result",()=>checkAnswer(v));retry.disabled=busy;question.append(retry);}
    const nav=el("div",null,"rv-actions");const back=btn("Back to saved questions",renderList),next=btn(index+1===queue.length?"Finish revision":"Next question →",()=>{index++;openQuestion();},"btn navy");back.disabled=busy;next.disabled=busy;nav.append(back,next);question.append(nav);
  }
  async function load(){
    if(ended||!owner)return;const t=++token,id=owner;clear();message("Loading your private revision list…");
    try{const result=await R.list(id,()=>t===token&&!ended);if(t!==token||ended||owner!==id)return;({items,limited,hidden}=result);page=0;content.hidden=false;message("");renderList();}
    catch(e){if(t!==token||ended)return;clear();message(R.unavailable(e)?"Revision setup is not ready yet. The academy administrator must run student-revision-setup.sql.":"Could not load your revision list. Refresh the page to retry.","error");}
  }
  filter.onchange=course.onchange=()=>{page=0;renderList();};
  $("#rv-refresh").onclick=load;$("#rv-start").onclick=()=>begin(filtered);
  $("#rv-prev").onclick=()=>{page--;renderList();};$("#rv-next").onclick=()=>{page++;renderList();};
  if(!api||!R){message("Student service could not load. Refresh the page to try again.","error");return;}
  api.auth.onAuthStateChange((event,s)=>{if(event==="SIGNED_OUT"||(owner&&s?.user?.id&&s.user.id!==owner))signOut();});
  (async()=>{try{const u=await A.verifiedUser();if(ended)return;if(!u){signOut();return;}owner=u.id;await load();}catch(e){if(!ended){clear();message("Could not verify your account. Refresh to try again.","error");}}})();
})();
