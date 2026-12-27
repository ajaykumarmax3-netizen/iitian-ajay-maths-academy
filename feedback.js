"use strict";
(() => {
  const A=window.AcademyStudent, api=A?.api, admin=document.body.dataset.feedback==="admin", $=s=>document.querySelector(s);
  const el=(tag,t,cls)=>{const x=document.createElement(tag);if(t!==undefined&&t!==null)x.textContent=t;if(cls)x.className=cls;return x;};
  const cats={question_error:"Question or solution error",website_issue:"Website / app problem",suggestion:"Improvement suggestion"};
  const sources={feedback:"Feedback form",practice:"Chapter practice",chapter_test:"Chapter test",mock:"Mock test",dpp:"Daily practice",revision:"Revision notebook"};
  const statuses={open:"Open",reviewing:"Under review",resolved:"Resolved"};
  const params=new URLSearchParams(location.search),uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const source=Object.hasOwn(sources,params.get("source"))?params.get("source"):"feedback", requested=params.get("question");
  const page=$("#feedback-content"), gate=$("#feedback-gate"), list=$("#feedback-list"), note=$("#feedback-note");
  let owner=null, linked=null, requestedStatus="open", offset=0, busy=false, ended=false, initialized=false;
  const msg=(t,err=false)=>{note.textContent=t;note.hidden=!t;note.dataset.kind=err?"error":"info";};
  const date=t=>new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(t))+" IST";
  const setGate=t=>{gate.textContent=t;gate.hidden=false;page.hidden=true;};
  const rpc=async(name,args={})=>{const r=await api.rpc(name,args);if(r.error)throw r.error;return r.data;};
  const safeError=e=>{
    if(e?.code==="PGRST202"||e?.code==="42883")return "Feedback setup is not enabled yet. Please contact the academy.";
    if(e?.code==="42501")return "Access denied. Please sign in with the correct account.";
    if(e?.code==="P0001"||e?.code==="22023")return e.message;
    return "Could not complete this request. Check your connection and try again.";
  };
  const still=()=>!ended&&owner!==null;
  const clearPrivate=()=>{ended=true;owner=null;linked=null;page.hidden=true;list.replaceChildren();if(!admin){$("#feedback-form").reset();$("#feedback-question").replaceChildren();}setGate("Your session changed. Reload this page after signing in.");};
  function renderReport(r){
    const box=el("article",null,"feedback-report"), header=el("div",null,"feedback-report-head");
    const badge=el("span",statuses[r.status]||"Unknown","feedback-status");badge.dataset.status=r.status;
    header.append(el("h3",cats[r.category]||"Feedback"),badge);box.append(header,el("p",(sources[r.source]||"Feedback")+" · "+date(r.created_at),"feedback-muted"));
    if(r.question_prompt){const q=el("div",null,"feedback-question");q.append(el("p",(A.courseNames[r.question_course]||r.question_course||"")+" · "+(r.question_topic||""),"feedback-muted"),el("p",r.question_prompt));if(admin&&r.question_id)q.append(el("p","Question ID: "+r.question_id,"feedback-no"));box.append(q);}
    box.append(el("p",r.message),el("p","Report ID: "+r.id,"feedback-no feedback-muted"));
    if(r.status!=="open")box.append(el("p","Updated: "+date(r.updated_at),"feedback-muted"));
    if(admin){
      const actions=el("div",null,"feedback-actions"), select=el("select");select.setAttribute("aria-label","Status for report "+r.id);
      for(const [value,label] of Object.entries(statuses)){const opt=el("option",label);opt.value=value;select.append(opt);}select.value=r.status;
      const btn=el("button","Update status","btn navy");btn.type="button";
      btn.onclick=async()=>{if(busy||!still())return;busy=true;btn.disabled=true;msg("Updating report…");
        try{await rpc("admin_set_feedback_status",{p_id:r.id,p_status:select.value});if(still()){busy=false;await load("Report status updated.");}}
        catch(e){if(still())msg(safeError(e),true);}finally{busy=false;btn.disabled=false;}};
      actions.append(select,btn);
      if(r.question_id){const a=el("a","Open reported question ↗","btn");a.href="question-admin.html?"+new URLSearchParams({reportQuestion:r.question_id});a.target="_blank";a.rel="noopener noreferrer";actions.append(a);}
      box.append(actions);
    }
    return box;
  }
  async function load(success=""){
    if(busy||!still())return;busy=true;msg("Loading reports…");$("#feedback-refresh").disabled=true;
    if(admin){$("#feedback-filter").disabled=true;$("#feedback-prev").disabled=true;$("#feedback-next").disabled=true;}
    try{const data=admin?await rpc("admin_academy_feedback",{p_status:requestedStatus,p_offset:offset}):await rpc("my_academy_feedback");if(!still())return;
      const rows=Array.isArray(data)?data:[];list.replaceChildren(...rows.slice(0,admin?25:50).map(renderReport));
      if(!rows.length)list.append(el("p",admin?"No reports in this filter.":"No reports submitted yet.","feedback-muted"));
      if(admin){$("#feedback-prev").disabled=offset===0;$("#feedback-next").disabled=rows.length<=25;$("#feedback-page-number").textContent="Page "+(Math.floor(offset/25)+1);}
      msg(success);return true;
    }catch(e){if(still()){list.replaceChildren();msg((success?success+" ":"")+safeError(e),true);}return false;}
    finally{busy=false;$("#feedback-refresh").disabled=false;if(admin)$("#feedback-filter").disabled=false;}
  }
  async function loadQuestion(){
    const qBox=$("#feedback-question"),cat=$("#feedback-category");
    if(params.get("category")==="question_error"||requested)cat.value="question_error";
    if(!requested)return;
    if(!uuid.test(requested)){qBox.hidden=false;qBox.textContent="Invalid question reference. Describe the course, chapter and question in your message.";return;}
    const r=await api.from("academy_questions").select("id,prompt,course,topic").eq("id",requested).eq("published",true).maybeSingle();
    if(!still())return;qBox.hidden=false;
    if(r.error||!r.data){qBox.textContent="This question could not be linked. Describe the course, chapter and question in your message.";return;}
    linked=r.data.id;cat.value="question_error";cat.disabled=true;
    qBox.replaceChildren(el("p",(A.courseNames[r.data.course]||r.data.course)+" · "+r.data.topic,"feedback-muted"),el("p",r.data.prompt),el("p","Question linked automatically.","feedback-muted"));
  }
  $("#feedback-refresh").onclick=()=>load();
  if(admin){
    $("#feedback-filter").onchange=e=>{requestedStatus=e.target.value;offset=0;load();};
    $("#feedback-prev").onclick=()=>{if(!busy&&offset>0){offset-=25;load();}};
    $("#feedback-next").onclick=()=>{if(!busy){offset+=25;load();}};
  }else{
    const form=$("#feedback-form"),send=$("#feedback-send");
    form.onsubmit=async e=>{
      e.preventDefault();if(!still()||busy)return;
      const category=$("#feedback-category").value,message=$("#feedback-message").value.trim();
      if(!Object.hasOwn(cats,category)||message.length<10||message.length>1000){msg("Please select a category and write 10–1000 characters.",true);return;}
      busy=true;send.disabled=true;msg("Sending feedback…");
      try{await rpc("submit_academy_feedback",{p_category:category,p_message:message,p_source:source,p_question_id:linked});if(!still())return;
        $("#feedback-message").value="";busy=false;await load("Feedback sent successfully. Thank you!");
      }catch(e){if(still())msg(safeError(e),true);}
      finally{busy=false;send.disabled=false;}
    };
  }
  (async()=>{
    if(!api){setGate("Connection unavailable. Reload online to use feedback.");return;}
    try{const user=await A.verifiedUser();if(!user){setGate("Sign in to "+(admin?"manage student feedback.":"send feedback and see your reports.").concat(" After signing in, return here and refresh."));$("#feedback-login").hidden=false;return;}
      owner=user.id;
      if(admin){const r=await api.from("academy_admins").select("user_id").eq("user_id",owner).maybeSingle();if(r.error||!r.data){setGate("Administrator access required.");return;}}
      api.auth.onAuthStateChange((event,session)=>{if(initialized&&(event==="SIGNED_OUT"||session?.user?.id&&session.user.id!==owner))clearPrivate();});
      initialized=true;
      if(!admin)await loadQuestion();
      if(!still())return;
      page.hidden=false;gate.hidden=true;await load();
    }catch(e){setGate("Could not verify your account. Reload and sign in again.");$("#feedback-login").hidden=false;}
  })();
  window.addEventListener("pageshow",e=>{if(e.persisted)location.reload();});
})();
