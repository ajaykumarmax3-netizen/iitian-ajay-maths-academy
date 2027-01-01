"use strict";
(() => {
 const $=s=>document.querySelector(s),A=window.AcademyStudent,api=A?.api,chapters=window.ACADEMY_PRACTICE_TOPICS||window.ACADEMY_CHAPTERS;
 const status=$("#qa-status"),panel=$("#qa-panel"),form=$("#qa-form"),course=$("#qa-course"),topic=$("#qa-topic"),list=$("#qa-list"),save=$("#qa-save"),fields=["a","b","c","d"].map(x=>$("#qa-"+x));
 const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null){if(window.AcademyMath)window.AcademyMath.setText(x,text);else x.textContent=text;}if(cls)x.className=cls;return x};
 const btn=(label,fn)=>{const x=el("button",label,"ct-secondary");x.type="button";x.onclick=fn;return x};
 const msg=(text,error=false)=>{status.textContent=text;status.classList.toggle("ct-error",error)};
 let editing=null,page=0,serial=0,busy=false,user=null;
 const PAGE=20;
 function fill(t=""){topic.replaceChildren(...chapters[course.value].map(x=>new Option(x[0],x[0])));if([...topic.options].some(o=>o.value===t))topic.value=t;}
 function reset(){editing=null;$("#qa-title").textContent="Add a single question";$("#qa-prompt").value="";fields.forEach(x=>x.value="");$("#qa-correct").value="0";$("#qa-explanation").value="";$("#qa-published").checked=false;$("#qa-cancel").hidden=true;save.textContent="Save question";window.AcademyMath?.clearPreview($("#qa-math-preview"));}
 function openEdit(q){if(busy)return;editing=q.id;$("#qa-title").textContent="Edit question";$("#qa-prompt").value=q.prompt;fields.forEach((x,i)=>x.value=q.options[i]);$("#qa-correct").value=String(q.correct_index);$("#qa-explanation").value=q.explanation;$("#qa-published").checked=q.published;$("#qa-cancel").hidden=false;save.textContent="Save changes";window.AcademyMath?.clearPreview($("#qa-math-preview"));form.scrollIntoView({behavior:"smooth",block:"start"});}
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
     actions.append(btn("Edit",()=>openEdit(q)),btn(q.published?"Unpublish":"Publish",()=>change(q.id,{published:!q.published})),btn("Delete",()=>{if(confirm("Permanently delete this question?"))change(q.id,null)}));
     card.append(actions);list.append(card);
   })
 }
 async function change(id,patch){
   if(busy)return;busy=true;
   try{const op=patch?api.from("academy_questions").update(patch):api.from("academy_questions").delete();const r=await op.eq("id",id).select("id").single();if(r.error)throw r.error;invalidateBulk("Question bank changed. Validate bulk questions again.");reset();msg(patch?"Publication status updated.":"Question deleted.");page=0;await load();}
   catch(e){msg("Could not update question: "+(e.message||"Unknown error"),true)}finally{busy=false}
 }
 const B=window.AcademyBulkQuestions,bulkText=$("#qa-bulk-text"),bulkFile=$("#qa-bulk-file"),bulkPublished=$("#qa-bulk-published"),bulkCheck=$("#qa-bulk-check"),bulkSave=$("#qa-bulk-save"),bulkStatus=$("#qa-bulk-status"),bulkPreview=$("#qa-bulk-preview");
 let preparation=null;
 const bulkMsg=(text,error=false)=>{bulkStatus.textContent=text;bulkStatus.classList.toggle("ct-error",error)};
 function invalidateBulk(message=""){preparation=null;bulkSave.disabled=true;bulkPreview.hidden=true;bulkPreview.replaceChildren();bulkMsg(message);}
 function lockBulk(on){
   busy=on;
   [course,topic,bulkText,bulkFile,bulkPublished,bulkCheck,$("#qa-bulk-sample"),$("#qa-bulk-template"),$("#qa-bulk-clear"),save].forEach(x=>x.disabled=on);
   bulkSave.disabled=on||!preparation||!preparation.rows.length;
 }
 async function existingPrompts(c,t){
   const found=new Set(),step=200;
   // Read existing prompts in bounded pages, including drafts. Never overwrite anything.
   for(let offset=0;;offset+=step){
     const r=await api.from("academy_questions").select("prompt").eq("course",c).eq("topic",t).order("id").range(offset,offset+step-1);
     if(r.error)throw r.error;
     const rows=r.data||[];rows.forEach(q=>found.add(B.promptKey(q.prompt)));
     if(rows.length<step)break;
   }
   return found;
 }
 function showPreview(){
   bulkPreview.replaceChildren();
   const {rows,skipped,c,t,published}=preparation;
   bulkMsg(rows.length+" ready to import · "+skipped+" existing question(s) skipped. Destination: "+A.courseNames[c]+" / "+t+". "+(published?"Will be published.":"Will be saved as drafts."));
   if(!rows.length)return;
   const box=el("details",null,"ct-review");box.open=true;
   box.append(el("summary","Review all "+rows.length+" new questions"));
   rows.forEach((row,i)=>{
     const q=el("details",null,"ct-review");
     q.append(el("summary",(i+1)+". "+row.prompt));
     row.options.forEach((opt,j)=>q.append(el("p","ABCD"[j]+". "+opt+(j===row.correct_index?" ✓ correct":""))));
     q.append(el("p","Solution: "+row.explanation));box.append(q);
   });
   bulkPreview.append(box);bulkPreview.hidden=false;
 }
 bulkText.oninput=()=>invalidateBulk("Changes detected. Validate again before importing.");
 bulkPublished.onchange=()=>invalidateBulk("Publication setting changed. Validate again.");
 $("#qa-bulk-clear").onclick=()=>{if(busy)return;bulkText.value="";bulkFile.value="";invalidateBulk();};
 $("#qa-bulk-sample").onclick=()=>{if(!B||busy)return;if(bulkText.value.trim()&&!confirm("Replace the current pasted questions with the sample?"))return;bulkText.value=JSON.stringify(B.sample,null,2);bulkFile.value="";invalidateBulk("Example loaded. Replace it with your own questions.");};
 $("#qa-bulk-template").onclick=()=>{
   const csv='Question,A,B,C,D,Correct,Solution\r\n';
   const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));const a=el("a");a.href=url;a.download="academy-question-template.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 bulkFile.onchange=async()=>{
   if(!B||busy||!bulkFile.files?.[0])return;const f=bulkFile.files[0];
   if(f.size>4*1024*1024){bulkFile.value="";bulkMsg("File is too large. Split into batches of up to 100 questions.",true);return;}
   lockBulk(true);invalidateBulk("Reading file…");
   try{const text=await f.text();if(text.length>B.MAX_TEXT)throw Error("File text is too large. Split it into smaller batches.");bulkText.value=text;bulkFile.value="";invalidateBulk("File loaded. Click Validate & preview.");}
   catch(e){bulkFile.value="";bulkMsg("Could not read file: "+e.message,true);}
   finally{lockBulk(false);}
 };
 bulkCheck.onclick=async()=>{
   if(busy||!B)return;
   invalidateBulk();lockBulk(true);bulkMsg("Validating and checking existing questions…");
   try{
     const parsed=B.parse(bulkText.value),c=course.value,t=topic.value,published=bulkPublished.checked;
     if(!t)throw Error("Choose a chapter first.");
     const existing=await existingPrompts(c,t);
     const rows=parsed.filter(q=>!existing.has(B.promptKey(q.prompt))).map(q=>({...q,course:c,topic:t,published}));
     preparation={rows,skipped:parsed.length-rows.length,c,t,published};showPreview();
   }catch(e){invalidateBulk();bulkMsg(e.message||"Validation failed.",true);}
   finally{lockBulk(false);}
 };
 bulkSave.onclick=async()=>{
   if(busy||!preparation||!preparation.rows.length)return;
   const plan=preparation;
   if(!confirm("Import "+plan.rows.length+" questions into "+plan.t+" as "+(plan.published?"published questions":"drafts")+"?"))return;
   lockBulk(true);bulkMsg("Importing "+plan.rows.length+" questions…");
   try{
     const existing=await existingPrompts(plan.c,plan.t);
     const fresh=plan.rows.filter(q=>!existing.has(B.promptKey(q.prompt)));
     if(fresh.length!==plan.rows.length){
       preparation={...plan,rows:fresh,skipped:plan.skipped+plan.rows.length-fresh.length};showPreview();return;
     }
     const r=await api.from("academy_questions").insert(fresh).select("id");
     if(r.error)throw r.error;
     if(!Array.isArray(r.data)||r.data.length!==fresh.length)throw Error("The database did not return a complete confirmation. Refresh and validate again before retrying.");
     bulkText.value="";bulkFile.value="";bulkPublished.checked=false;
     invalidateBulk(fresh.length+" questions successfully "+(plan.published?"published":"saved as drafts")+"."+(plan.skipped?" "+plan.skipped+" existing questions skipped.":""));
     page=0;try{await load();}catch{msg("Questions were imported, but the refreshed chapter list could not load. Refresh the page.",true);}
   }catch(e){invalidateBulk();bulkMsg("Import could not be confirmed: "+(e.message||"Unknown error")+". Your pasted questions are retained. Validate again before retrying to skip any existing questions.",true);}
   finally{lockBulk(false);}
 };
 if(!B){bulkCheck.disabled=true;bulkMsg("Bulk import script could not load. Refresh the page.",true);}
 course.onchange=()=>{invalidateBulk();reset();fill();page=0;load()};topic.onchange=()=>{invalidateBulk();reset();page=0;load()};$("#qa-cancel").onclick=reset;
 $("#qa-prev").onclick=()=>{if(page>0){page--;load()}};$("#qa-next").onclick=()=>{page++;load()};
 form.onsubmit=async e=>{
   e.preventDefault();if(busy)return;
   const options=fields.map(x=>x.value.trim()),prompt=$("#qa-prompt").value.trim(),explanation=$("#qa-explanation").value.trim();
   if(!prompt||!explanation||options.some(x=>!x)||new Set(options).size!==4){msg("Enter a question, four different answers and a solution.",true);return;}
   const row={course:course.value,topic:topic.value,prompt,options,correct_index:Number($("#qa-correct").value),explanation,published:$("#qa-published").checked};
   save.disabled=true;busy=true;
   try{const op=editing?api.from("academy_questions").update(row).eq("id",editing):api.from("academy_questions").insert(row);const r=await op.select("id").single();if(r.error)throw r.error;invalidateBulk("Question bank changed. Validate bulk questions again.");reset();msg(row.published?"Saved and published. Students can practise this question.":"Saved as draft. Publish when ready.");page=0;await load();}
   catch(e){msg("Could not save question: "+(e.message||"Unknown error"),true)}finally{save.disabled=false;busy=false}
 };
 if(!api||!chapters){msg("Administrator service could not load. Refresh to try again.",true);return;}
 api.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"){panel.hidden=true;msg("Signed out. Open the admin dashboard to sign in again.",true)}});
 (async()=>{try{
   user=await A.verifiedUser();if(!user){msg("Sign in with your administrator account using the admin dashboard.",true);return;}
   const r=await api.from("academy_admins").select("user_id").eq("user_id",user.id).maybeSingle();
   if(r.error||!r.data){msg("Administrator access required.",true);return;}
   const params=new URLSearchParams(location.search),selectedCourse=params.get("level"),selectedTopic=params.get("topic");
   const selected=Object.hasOwn(chapters,selectedCourse)&&chapters[selectedCourse]?.some(x=>x[0]===selectedTopic);
   if(selected)course.value=selectedCourse;
   fill(selected?selectedTopic:"");
   const reportedId=params.get("reportQuestion");
   let reported=null,reportMissing=false;
   if(reportedId){
     if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reportedId)){
       const match=await api.from("academy_questions").select("*").eq("id",reportedId).maybeSingle();
       const q=match.data;
       if(!match.error&&q&&chapters[q.course]?.some(x=>x[0]===q.topic)){reported=q;course.value=q.course;fill(q.topic);}
       else reportMissing=true;
     }else reportMissing=true;
   }
   if((await A.verifiedUser())?.id!==user.id){msg("Administrator session changed. Sign in again.",true);return;}
   panel.hidden=false;msg("Administrator access verified.");
   if(reported){openEdit(reported);msg("Reported question opened for editing. Review the issue before saving any change.");}
   else if(reportMissing)msg("Reported question is unavailable or was deleted. Review the stored report in Student feedback.",true);
   else if(selected&&location.hash==="#qa-bulk")$("#qa-bulk").scrollIntoView?.({block:"start"});
   await load();
 }catch(e){msg("Unable to verify administrator access.",true)}})();
})();
