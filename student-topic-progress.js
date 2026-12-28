"use strict";
(()=>{
  const E=window.AcademyTopicEngine,A=window.AcademyStudent,table="student_topic_progress",fields="section_id,completed,last_visited_at";
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
  const button=(text,css)=>{const b=el("button",text,"btn "+css);b.type="button";return b;};
  const link=(text,href,css)=>{const a=el("a",text,css);a.href=href;return a;};
  async function attach({box,outline,sections,course,topic,api}){
    if(!E||!A||!api||!sections.length)return;
    const panel=el("section",null,"topic-progress-panel");panel.id="topic-progress";
    const info=el("p","Checking your saved progress…","topic-progress-status");info.setAttribute("role","status");info.setAttribute("aria-live","polite");
    panel.append(el("h3","Topic progress"),info);box.insertBefore(panel,outline);
    let user;try{user=await A.verifiedUser();}catch{info.textContent="Could not verify your account. You can still study the notes.";return;}
    if(!user){info.textContent="Sign in to save topic completion and continue learning on another device.";panel.append(link("Student login","login.html","btn navy"));return;}
    let current=true,busy=false,rows=[],controls=[],feedback=null;
    const show=(message,error=false)=>{info.textContent=message;info.classList.toggle("topic-progress-error",error);};
    const disabled=()=>{for(const c of controls){c.mark.disabled=busy||!current;c.place.disabled=busy||!current;}};
    const summary=el("div",null,"topic-progress-summary"),count=el("span",""),pct=el("strong","");summary.append(count,pct);summary.hidden=true;
    const meter=el("progress",null,"topic-progress-meter");meter.max=100;meter.value=0;meter.setAttribute("aria-label","Published topic completion");meter.hidden=true;
    const resume=link("Continue learning","#","btn navy");resume.hidden=true;panel.append(summary,meter,resume);
    api.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||(event==="SIGNED_IN"&&session?.user?.id&&session.user.id!==user.id)){current=false;rows=[];disabled();for(const c of controls){c.tag.hidden=true;c.mark.hidden=true;c.place.hidden=true;c.local.textContent="";}summary.hidden=true;meter.hidden=true;resume.hidden=true;show("Sign in again to save progress.");}});
    try{
      for(let offset=0;;offset+=500){
        const r=await api.from(table).select(fields).eq("user_id",user.id).eq("course",course).eq("topic",topic).order("section_id").range(offset,offset+499);
        if(r.error)throw r.error;rows.push(...(r.data||[]));if((r.data||[]).length<500)break;
      }
    }catch(e){if(current)show(E.missing(e)?"Topic progress is not set up yet. Your existing chapter progress still works.":"Could not load topic progress. Refresh to try again.",true);return;}
    if(!current)return;
    const rendered=new Map(sections.map(s=>[s.id,s]));rows=rows.filter(r=>rendered.has(r.section_id));
    const lookup=id=>rows.find(r=>r.section_id===id);
    function render(){
      if(!current)return;
      const state=E.summarize(sections,rows);summary.hidden=false;meter.hidden=false;resume.hidden=!state.resume;
      count.textContent=state.completed+" of "+state.total+" published topics complete";pct.textContent=state.percent+"%";meter.value=state.percent;
      if(state.resume){resume.href="#section-"+state.resume.id;resume.textContent=(state.completed===state.total?"Review: ":state.latest?"Continue: ":"Start: ")+state.resume.title;resume.dataset.sectionId=state.resume.id;}
      for(const c of controls){const done=lookup(c.id)?.completed===true;c.tag.hidden=!done;c.mark.textContent=done?"Undo topic completion":"Mark topic complete";c.mark.setAttribute("aria-pressed",String(done));c.local.textContent=feedback?.id===c.id?feedback.text:[done?"Completed":"",state.latest?.section_id===c.id?"Last saved topic":""].filter(Boolean).join(" · ");c.local.classList.toggle("topic-progress-error",feedback?.id===c.id&&feedback.error===true);}
      disabled();
    }
    async function write(id,completion=null){
      if(!current||busy||!rendered.has(id))return;
      busy=true;feedback={id,text:"Saving…"};disabled();show("Saving…");const control=controls.find(c=>c.id===id);if(control)control.local.textContent="Saving…";
      const base={user_id:user.id,course,topic,section_id:id,last_visited_at:new Date().toISOString()};
      try{
        let r;
        if(completion!==null)r=await api.from(table).upsert({...base,completed:completion},{onConflict:"user_id,section_id"}).select(fields).single();
        else{const touch=()=>api.from(table).update({last_visited_at:base.last_visited_at}).eq("user_id",user.id).eq("section_id",id).select(fields).maybeSingle();r=await touch();if(!r.error&&!r.data){r=await api.from(table).insert({...base,completed:false}).select(fields).single();if(r.error?.code==="23505")r=await touch();}}
        if(r.error||!r.data)throw r.error||Error("Save returned no row.");
        if(!current)return;rows=rows.filter(x=>x.section_id!==id).concat(r.data);
        feedback={id,text:completion===true?"Topic completed and saved.":completion===false?"Topic completion undone.":"Your place is saved."};show(feedback.text);
      }catch{if(current){feedback={id,text:"Could not save topic progress. Try again.",error:true};show(feedback.text,true);}}
      finally{busy=false;render();}
    }
    for(const section of sections){
      const node=box.querySelector("#section-"+section.id);if(!node)continue;
      const row=outline.querySelector('a[href="#section-'+section.id+'"]'),tag=el("span","Completed","topic-complete-tag");tag.hidden=true;
      if(row){row.parentNode.classList.add("topic-outline-row");row.parentNode.append(tag);}
      const foot=el("div",null,"topic-section-footer"),actions=el("div",null,"topic-progress-actions"),mark=button("Mark topic complete","navy"),place=button("Save my place","outline"),local=el("p","");local.setAttribute("aria-live","polite");
      const index=sections.findIndex(s=>s.id===section.id),next=sections[index+1],previous=sections[index-1];
      actions.append(mark,place);
      if(previous)actions.append(link("← Previous topic","#section-"+previous.id,"text-link"));
      if(next)actions.append(link("Next topic →","#section-"+next.id,"text-link"));
      foot.append(actions,local);node.append(foot);controls.push({id:section.id,mark,place,tag,local});
      mark.onclick=()=>write(section.id,lookup(section.id)?.completed!==true);place.onclick=()=>write(section.id);
    }
    resume.addEventListener("click",()=>{if(current&&!busy&&resume.dataset.sectionId)write(resume.dataset.sectionId);});
    show("Mark a topic when you finish it, or save your place to resume later. Topic progress is separate from chapter completion.");render();
  }
  window.AcademyTopicProgress={attach};
})();
