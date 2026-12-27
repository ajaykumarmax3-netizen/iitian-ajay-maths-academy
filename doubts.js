"use strict";
(() => {
  const A=window.AcademyStudent, api=A?.api, admin=document.body.dataset.doubts==="admin", $=id=>document.querySelector("#doubt-"+id);
  const page=$("content"),gate=$("gate"),list=$("list"),note=$("note"),filter=$("filter");
  const COURSES={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics"};
  const STATUS={pending:"Pending",answered:"Answered"};
  const fields="id,student_id,course,chapter,title,question,attempt,answer,answered_at,status,created_at";
  const table=()=>api.from("academy_doubts");
  const entries=course=>(window.ACADEMY_CHAPTERS?.[course]||[]).map(c=>c[0]);
  const option=(value,label)=>{const x=el("option",label);x.value=value;return x;};
  const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined&&text!==null){if(window.AcademyMath)window.AcademyMath.setText(x,text);else x.textContent=text;}if(cls)x.className=cls;return x;};
  let owner=null,ended=false,ready=false,busy=false,offset=0,more=false;
  const still=()=>!ended&&owner!==null;
  const fmt=t=>t?new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(t))+" IST":"";
  const msg=(t,err=false)=>{note.textContent=t;note.hidden=!t;note.dataset.kind=err?"error":"info";};
  const setGate=t=>{page.hidden=true;gate.hidden=false;gate.textContent=t;};
  const error=e=>{
    if(["PGRST202","PGRST204","PGRST205","42P01","42703"].includes(e?.code))return "The doubt system has not been set up yet. Please contact the academy.";
    if(e?.code==="42501")return "Access denied. Please check your account.";
    if(e?.code==="LIMIT")return "You have submitted five doubts today. Try again tomorrow (IST).";
    if(e?.code==="DUPLICATE")return "This question was already submitted today. Check My doubts.";
    if(e?.code==="STALE")return "This doubt was updated elsewhere. Refresh and try again.";
    return "Could not complete the request. Check your connection and try again.";
  };
  async function get(q){const r=await q;if(r.error)throw r.error;return r.data;}
  function lock(on){
    busy=on;filter.disabled=on;$("refresh").disabled=on;$("prev").disabled=on||offset===0;$("next").disabled=on||!more;
    if(!admin)$("send").disabled=on;
    for(const b of list.querySelectorAll("button"))b.disabled=on;
  }
  function clearPrivate(){
    ended=true;owner=null;ready=false;list.replaceChildren();note.textContent="";
    if(!admin){$("form").reset();$("title").value="";$("question").value="";$("attempt").value="";window.AcademyMath?.clearPreview($("math-preview"));}
    setGate("Your session changed. Sign in and reload this page.");$("login").hidden=false;
  }
  function populateChapters(){
    const chapters=entries($("course").value);$("chapter").replaceChildren(...chapters.map(c=>option(c,c)),option("Other / General","Other / General"));
  }
  function questionSection(label,text,cls){
    const div=el("section",null,cls);div.append(el("h4",label),el("p",text));return div;
  }
  function render(row){
    const card=el("article",null,"feedback-report"),header=el("div",null,"feedback-report-head");
    const badge=el("span",STATUS[row.status]||"Unknown","feedback-status");badge.dataset.status=row.status;
    header.append(el("h3",row.title),badge);
    card.append(header,el("p",(COURSES[row.course]||row.course)+" · "+row.chapter+" · "+fmt(row.created_at),"feedback-muted"));
    if(admin)card.append(el("p","Student account reference: "+row.student_id,"feedback-muted feedback-no"));
    card.append(questionSection("Question",row.question,"doubt-question"));
    if(row.attempt)card.append(questionSection("Student's working",row.attempt,"doubt-question"));
    if(row.answer){
      const ans=questionSection("Teacher's answer",row.answer,"doubt-answer");
      ans.append(el("p","Answered / updated "+fmt(row.answered_at),"feedback-muted"));card.append(ans);
    }else card.append(el("p","Waiting for the teacher's answer.","doubt-wait"));
    if(admin){
      const form=el("form",null,"student-form doubt-editor"),label=el("label",row.answer?"Edit teacher's answer":"Write teacher's answer"),ta=el("textarea");
      ta.required=true;ta.minLength=3;ta.maxLength=10000;ta.value=row.answer||"";ta.placeholder="Explain the concept, show the steps and give the final answer.";
      label.append(ta);form.append(label,el("p","This answer is visible to the student who submitted the doubt and authorised administrators.","field-hint"));
      const preview=el("div");form.append(preview);window.AcademyMath?.addPreview(preview,[{field:ta,label:"Teacher's answer"}]);
      const btn=el("button",row.answer?"Update answer":"Send answer","btn navy");btn.type="submit";form.append(btn);card.append(form);
      form.onsubmit=async e=>{
        e.preventDefault();if(busy||!still())return;
        const answer=ta.value.trim();if(answer.length<3||answer.length>10000){msg("Write an answer of 3–10,000 characters.",true);return;}
        lock(true);msg("Saving teacher answer…");
        try{
          let q=table().update({answer,answered_at:new Date().toISOString()}).eq("id",row.id).eq("status",row.status);
          if(row.answered_at)q=q.eq("answered_at",row.answered_at);
          const saved=await get(q.select("id").maybeSingle());
          if(!saved)throw {code:"STALE"};
          if(still()){lock(false);offset=0;await load(row.answer?"Teacher answer updated.":"Answer sent to the student.");}
        }catch(e){if(still())msg(error(e),true);}
        finally{if(still())lock(false);}
      };
    }
    return card;
  }
  async function load(success=""){
    if(!still()||busy)return;
    lock(true);msg("Loading doubts…");
    try{
      let q=table().select(fields);
      if(!admin)q=q.eq("student_id",owner);
      if(filter.value!=="all"&&Object.hasOwn(STATUS,filter.value))q=q.eq("status",filter.value);
      const rows=await get(q.order("created_at",{ascending:false}).order("id",{ascending:false}).range(offset,offset+20));
      if(!still())return;
      more=rows.length>20;list.replaceChildren(...rows.slice(0,20).map(render));
      if(!rows.length)list.append(el("p",admin?"No student doubts match this filter.":"No doubts match this filter.","feedback-muted"));
      $("page-number").textContent="Page "+(Math.floor(offset/20)+1);msg(success);
    }catch(e){if(still()){more=false;list.replaceChildren();msg((success?success+" ":"")+error(e),true);}}
    finally{if(still())lock(false);}
  }
  async function submit(row){
    for(let submission_slot=1;submission_slot<=5;submission_slot++){
      if(!still())return;
      const res=await table().insert({...row,submission_slot},{defaultToNull:false});
      if(!res.error)return;
      if(res.error.code!=="23505")throw res.error;
      if(String(res.error.message).includes("academy_doubts_daily_question_idx"))throw {code:"DUPLICATE"};
    }
    throw {code:"LIMIT"};
  }
  if(!admin){
    $("course").replaceChildren(...Object.entries(COURSES).map(([k,v])=>option(k,v)));
    $("course").value="class11";populateChapters();$("course").onchange=populateChapters;
    $("form").onsubmit=async e=>{
      e.preventDefault();if(busy||!still())return;
      const course=$("course").value,chapter=$("chapter").value,title=$("title").value.trim(),question=$("question").value.trim(),attempt=$("attempt").value.trim();
      if(!Object.hasOwn(COURSES,course)||![...entries(course),"Other / General"].includes(chapter)||title.length<3||title.length>120||question.length<10||question.length>4000||attempt.length>2000){
        msg("Choose a course and chapter, enter a title (3–120 characters) and question (10–4,000 characters).",true);return;
      }
      lock(true);msg("Submitting your doubt…");
      try{
        await submit({course,chapter,title,question,attempt});if(!still())return;
        $("title").value="";$("question").value="";$("attempt").value="";window.AcademyMath?.clearPreview($("math-preview"));
        filter.value="all";offset=0;lock(false);await load("Doubt submitted successfully. Check here for your teacher's answer.");
      }catch(e){if(still())msg(error(e),true);}
      finally{if(still())lock(false);}
    };
  }
  $("refresh").onclick=()=>load();
  filter.onchange=()=>{if(!busy){offset=0;load();}};
  $("prev").onclick=()=>{if(!busy&&offset>0){offset-=20;load();}};
  $("next").onclick=()=>{if(!busy&&more){offset+=20;load();}};
  (async()=>{
    if(!api){setGate("Connection unavailable. Reload online to use the doubt system.");return;}
    try{
      const user=await A.verifiedUser();
      if(!user){setGate("Sign in to "+(admin?"answer student doubts.":"ask questions and read your teacher's answers."));$("login").hidden=false;return;}
      owner=user.id;
      api.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||session?.user?.id&&session.user.id!==owner)clearPrivate();});
      if(admin){const r=await api.from("academy_admins").select("user_id").eq("user_id",owner).maybeSingle();if(!still())return;if(r.error||!r.data){setGate("Administrator access required.");return;}}
      if(!still())return;
      if(!admin){$("course").value=A.courseOf?.(user)||"class11";populateChapters();}
      ready=true;gate.hidden=true;page.hidden=false;await load();
    }catch(e){if(!ended){setGate("Could not verify your account. Sign in and reload.");$("login").hidden=false;}}
  })();
  window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
})();
