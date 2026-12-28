"use strict";
(()=>{
  const MAX=100;
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const eligible=(row,scope)=>!!row&&uuid.test(row.id)&&row.course===scope.course&&row.topic===scope.topic&&row.kind==="notes"&&row.published===false&&row.url==null&&row.pdf_path==null&&typeof row.body==="string"&&!!row.body.trim();
  const same=(a,b)=>["id","course","topic","kind","published","title","body","url","pdf_path","section_id","item_order"].every(k=>a[k]===b[k]);
  async function readDrafts(ctx){
    const rows=[];
    for(let offset=0;;offset+=500){
      const r=await ctx.api.from("academy_materials").select("*").eq("course",ctx.course).eq("topic",ctx.topic).eq("kind","notes").eq("published",false).order("id").range(offset,offset+499);
      if(r.error)throw r.error;
      if(!Array.isArray(r.data))throw Error("Could not read chapter drafts.");
      rows.push(...r.data);
      if(r.data.length<500)break;
    }
    const positions=new Map((ctx.sections||[]).map(s=>[s.id,s.position]));
    const sectionPosition=x=>positions.get(x.section_id)??10000;
    return rows.filter(x=>eligible(x,ctx)).sort((a,b)=>sectionPosition(a)-sectionPosition(b)||(a.item_order??10)-(b.item_order??10)||String(a.title).localeCompare(String(b.title))||a.id.localeCompare(b.id));
  }
  async function publish(ctx,notes,stillActive=()=>true){
    if(!Array.isArray(notes)||!notes.length||notes.length>MAX||notes.some(n=>!eligible(n,ctx)))throw Error("Select 1–100 written draft notes in this chapter.");
    const ids=notes.map(n=>n.id), requested=new Set(ids);
    if(requested.size!==ids.length)throw Error("Duplicate draft selection. Refresh the list.");
    // Verify the reviewed versions again; do not publish if a note changed or is no longer a draft.
    const fresh=new Map((await readDrafts(ctx)).map(n=>[n.id,n]));
    if(notes.some(n=>!fresh.has(n.id)||!same(n,fresh.get(n.id))))throw Error("A selected draft changed or was already published. Refresh drafts and review again. No publish request was sent.");
    if(!stillActive())throw Error("The admin session changed. No publish request was sent.");
    // Existing admin-only RLS remains the authorization boundary. Exactly one UPDATE;
    // only the published flag changes, and only eligible, explicitly selected IDs.
    let q=ctx.api.from("academy_materials").update({published:true}).eq("course",ctx.course).eq("topic",ctx.topic).eq("kind","notes").eq("published",false).is("url",null).in("id",ids);
    if(notes.some(n=>Object.hasOwn(n,"pdf_path")))q=q.is("pdf_path",null);
    const r=await q.select("id");
    if(r.error)throw r.error;
    if(!Array.isArray(r.data)||r.data.some(n=>!requested.has(n.id))||new Set(r.data.map(n=>n.id)).size!==r.data.length)throw Error("Unexpected publish response. Refresh the dashboard before doing anything else.");
    return r.data.map(n=>n.id);
  }
  window.AcademyBulkPublish={eligible,readDrafts,publish,MAX};
  const $=id=>document.getElementById(id),dialog=$("bulk-publish-dialog");
  if(!dialog)return;
  const list=$("bulk-publish-list"),status=$("bulk-publish-status"),summary=$("bulk-publish-summary"),selectAll=$("bulk-publish-all"),clear=$("bulk-publish-clear"),refresh=$("bulk-publish-refresh"),review=$("bulk-publish-reviewed"),submit=$("bulk-publish-submit"),closeButton=$("bulk-publish-close");
  const el=(tag,content,cls)=>{const n=document.createElement(tag);if(content!=null)n.textContent=content;if(cls)n.className=cls;return n;};
  let ctx=null, drafts=[], selected=new Set(), checks=new Map(), busy=false, ready=false, generation=0;
  const report=(message,kind="info")=>{status.textContent=message;status.dataset.kind=kind;};
  function sync(resetReview=false){
    if(resetReview)review.checked=false;
    summary.textContent=selected.size+" selected · "+drafts.length+" eligible draft"+(drafts.length===1?"":"s");
    selectAll.textContent=drafts.length>MAX?"Select first "+MAX+" drafts":"Select all drafts";
    selectAll.disabled=busy||!ready||!drafts.length;
    clear.disabled=busy||!ready||!selected.size;
    refresh.disabled=busy||!ctx;
    review.disabled=busy||!ready||!selected.size;
    submit.disabled=busy||!ready||!selected.size||!review.checked;
    submit.textContent=selected.size?"Publish "+selected.size+" selected note"+(selected.size===1?"":"s"):"Publish selected notes";
    closeButton.disabled=busy;
    for(const [id,box] of checks){box.checked=selected.has(id);box.disabled=busy||!ready||(!box.checked&&selected.size>=MAX);}
  }
  function render(){
    list.replaceChildren();checks.clear();
    if(!drafts.length){list.append(el("p",ready?"No eligible written drafts remain in this chapter.":"No drafts loaded.","publish-empty"));return;}
    const names=new Map((ctx.sections||[]).map(s=>[s.id,s.position+". "+s.title]));
    for(const n of drafts){
      const card=el("article",null,"publish-note");
      const label=el("label",null,"publish-select"),box=el("input");box.type="checkbox";box.checked=selected.has(n.id);checks.set(n.id,box);
      const title=el("span",n.title||"(Untitled note)");
      label.append(box,title);
      box.onchange=()=>{if(busy||!ready){sync();return;}if(box.checked&&selected.size<MAX)selected.add(n.id);else selected.delete(n.id);sync(true);};
      const section=el("p",n.section_id?(names.get(n.section_id)||"Chapter section")+" · Item "+(n.item_order??10):"Additional material","publish-section");
      const details=el("details",null,"publish-details"),heading=el("summary","Preview full note");
      const body=el("div",n.body,"publish-body"),mathStatus=el("p","","publish-math-status");
      mathStatus.setAttribute("role","status");
      let loaded=false;
      details.addEventListener("toggle",async()=>{
        if(!details.open||loaded)return;loaded=true;
        if(!window.AcademyMath)return;
        try{
          const result=await window.AcademyMath.setText(body,n.body);
          if(result.invalid||result.unavailable)mathStatus.textContent="Some mathematics is shown as source text. Review it before publishing.";
        }catch{mathStatus.textContent="Math preview unavailable; original text is shown.";}
      });
      details.append(heading,mathStatus,body);card.append(label,section,details);list.append(card);
    }
  }
  async function reload(message="Review the full notes and choose what to publish.",kind="info"){
    const token=++generation,current=ctx;
    if(!current)return;
    busy=true;ready=false;drafts=[];selected.clear();render();sync(true);report("Loading current drafts…");
    try{
      const rows=await readDrafts(current);
      if(token!==generation||ctx!==current)return;
      drafts=rows;ready=true;render();
      report(message,kind);
    }catch(e){
      if(token!==generation||ctx!==current)return;
      report((kind==="success"||kind==="review"?message+" ":"")+"Could not load current drafts. "+String(e.message||"Try again."),"error");
    }finally{if(token===generation&&ctx===current){busy=false;sync();}}
  }
  function close(force=false){
    if(busy&&!force)return;
    generation++;ctx=null;drafts=[];selected.clear();busy=false;ready=false;checks.clear();review.checked=false;
    if(dialog.open)dialog.close();
    list.replaceChildren();report("");sync(true);
  }
  function open(context){
    if(busy||dialog.open)return;
    ctx=context;$("bulk-publish-scope").textContent=ctx.courseName+" · "+ctx.topic;dialog.showModal();reload();
  }
  selectAll.onclick=()=>{
    if(!ready||busy)return;
    selected=new Set(drafts.slice(0,MAX).map(n=>n.id));sync(true);
  };
  clear.onclick=()=>{if(!busy){selected.clear();sync(true);}};
  refresh.onclick=()=>{if(!busy&&ctx)reload();};
  review.onchange=()=>sync();
  closeButton.onclick=()=>close();
  dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
  submit.onclick=async()=>{
    if(!ready||busy||!review.checked||!selected.size||!ctx)return;
    const current=ctx,token=generation,notes=drafts.filter(n=>selected.has(n.id));
    if(notes.length!==selected.size||notes.length>MAX)return;
    if(!confirm("Publish "+notes.length+" reviewed written note"+(notes.length===1?"":"s")+" for "+current.courseName+" · "+current.topic+"? They will become visible to students. No other records will be changed."))return;
    busy=true;sync();report("Checking reviewed drafts, then publishing…");
    try{
      const ids=await publish(current,notes,()=>ctx===current&&generation===token&&dialog.open);
      if(token!==generation||ctx!==current)return;
      const confirmed=new Set(ids),published=notes.filter(n=>confirmed.has(n.id));
      const count=published.length,message=count+" note"+(count===1?"":"s")+" published."+ (count===notes.length?" No other records were changed.":" "+(notes.length-count)+" selected note(s) were not updated. Review the refreshed list before trying again.");
      try{current.onPublished?.(published,message);}catch{/* The database response remains authoritative. */}
      await reload(message,count===notes.length?"success":"review");
    }catch(e){
      if(token!==generation||ctx!==current)return;
      ready=false;report("Publish not confirmed. "+String(e.message||"Refresh before retrying.")+" Refresh drafts to check the current state.","error");
    }finally{if(token===generation&&ctx===current){busy=false;sync(true);}}
  };
  Object.assign(window.AcademyBulkPublish,{open,close});
})();
