"use strict";
(() => {
 const $=s=>document.querySelector(s),A=window.AcademyStudent,api=A?.api,chapters=window.ACADEMY_CHAPTERS;
 const status=$("#qa-status"),panel=$("#qa-panel"),form=$("#qa-form"),course=$("#qa-course"),topic=$("#qa-topic"),list=$("#qa-list"),save=$("#qa-save"),fields=["a","b","c","d"].map(x=>$("#qa-"+x));
 const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x};
 const btn=(label,fn)=>{const x=el("button",label,"ct-secondary");x.type="button";x.onclick=fn;return x};
 const msg=(text,error=false)=>{status.textContent=text;status.classList.toggle("ct-error",error)};
 let editing=null,page=0,serial=0,busy=false,user=null;
 const PAGE=20;
 function fill(t=""){topic.replaceChildren(...chapters[course.value].map(x=>new Option(x[0],x[0])));if([...topic.options].some(o=>o.value===t))topic.value=t;}
 function reset(){editing=null;$("#qa-title").textContent="Add a question";$("#qa-prompt").value="";fields.forEach(x=>x.value="");$("#qa-correct").value="0";$("#qa-explanation").value="";$("#qa-published").checked=false;$("#qa-cancel").hidden=true;save.textContent="Save question";}
 async function load(){
   const token=++serial,c=course.value,t=topic.value,p=page;
   list.replaceChildren(el("p","Loading questions…"));$("#qa-prev").disabled=true;$("#qa-next").disabled=true;
   const r=await api.from("academy_questions").select("*",{count:"exact"}).eq("course",c).eq("topic",t).order("created_at",{ascending:false}).order("id").range(p*PAGE,p*PAGE+PAGE-1);
   if(token!==serial)return;
   if(r.error){list.replaceChildren();msg("Question bank unavailable. Run chapter-tests-setup.sql in Supabase first, then refresh.",true);return;}
   list.replaceChildren();const rows=r.data||[],total=r.count??rows.length;$("#qa-count").textContent=total+" questions · page "+(p+1);
   $("#qa-prev").disabled=p===0;$("#qa-next").disabled=(p+1)*PAGE>=total;
   if(!rows.length)list.append(el("p","No questions yet. Add one above.","ct-muted"));
   rows.forEach(q=>{
     const card=el("article",null,"ct-admin-row");
     card.append(el("strong",q.prompt),el("p",q.published?"Published":"Draft","ct-muted"),el("p","Correct: "+q.options[q.correct_index]));
     const actions=el("div",null,"ct-actions");
     actions.append(btn("Edit",()=>{if(busy)return;editing=q.id;$("#qa-title").textContent="Edit question";$("#qa-prompt").value=q.prompt;fields.forEach((x,i)=>x.value=q.options[i]);$("#qa-correct").value=String(q.correct_index);$("#qa-explanation").value=q.explanation;$("#qa-published").checked=q.published;$("#qa-cancel").hidden=false;save.textContent="Save changes";form.scrollIntoView({behavior:"smooth",block:"start"});}),btn(q.published?"Unpublish":"Publish",()=>change(q.id,{published:!q.published})),btn("Delete",()=>{if(confirm("Permanently delete this question?"))change(q.id,null)}));
     card.append(actions);list.append(card);
   })
 }
 async function change(id,patch){
   if(busy)return;busy=true;
   try{const op=patch?api.from("academy_questions").update(patch):api.from("academy_questions").delete();const r=await op.eq("id",id).select("id").single();if(r.error)throw r.error;reset();msg(patch?"Publication status updated.":"Question deleted.");page=0;await load();}
   catch(e){msg("Could not update question: "+(e.message||"Unknown error"),true)}finally{busy=false}
 }
 course.onchange=()=>{reset();fill();page=0;load()};topic.onchange=()=>{reset();page=0;load()};$("#qa-cancel").onclick=reset;
 $("#qa-prev").onclick=()=>{if(page>0){page--;load()}};$("#qa-next").onclick=()=>{page++;load()};
 form.onsubmit=async e=>{
   e.preventDefault();if(busy)return;
   const options=fields.map(x=>x.value.trim()),prompt=$("#qa-prompt").value.trim(),explanation=$("#qa-explanation").value.trim();
   if(!prompt||!explanation||options.some(x=>!x)||new Set(options).size!==4){msg("Enter a question, four different answers and a solution.",true);return;}
   const row={course:course.value,topic:topic.value,prompt,options,correct_index:Number($("#qa-correct").value),explanation,published:$("#qa-published").checked};
   save.disabled=true;busy=true;
   try{const op=editing?api.from("academy_questions").update(row).eq("id",editing):api.from("academy_questions").insert(row);const r=await op.select("id").single();if(r.error)throw r.error;reset();msg(row.published?"Saved and published. Students can practise this question.":"Saved as draft. Publish when ready.");page=0;await load();}
   catch(e){msg("Could not save question: "+(e.message||"Unknown error"),true)}finally{save.disabled=false;busy=false}
 };
 if(!api||!chapters){msg("Administrator service could not load. Refresh to try again.",true);return;}
 api.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"){panel.hidden=true;msg("Signed out. Open the admin dashboard to sign in again.",true)}});
 (async()=>{try{
   user=await A.verifiedUser();if(!user){msg("Sign in with your administrator account using the admin dashboard.",true);return;}
   const r=await api.from("academy_admins").select("user_id").eq("user_id",user.id).maybeSingle();
   if(r.error||!r.data){msg("Administrator access required.",true);return;}
   fill();panel.hidden=false;msg("Administrator access verified.");await load();
 }catch(e){msg("Unable to verify administrator access.",true)}})();
})();
