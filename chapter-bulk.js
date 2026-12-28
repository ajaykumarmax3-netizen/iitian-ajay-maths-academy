"use strict";
(()=>{
  const trim=x=>x.trim();
  const normalize=x=>trim(x).toLowerCase();
  const validOrder=x=>Number.isInteger(x)&&x>=1&&x<=9999;
  const fields=(obj,expected)=>obj&&typeof obj==="object"&&!Array.isArray(obj)&&Object.keys(obj).length===expected.length&&expected.every(k=>Object.hasOwn(obj,k));
  const checkText=(x,max)=>typeof x==="string"&&trim(x).length>0&&[...trim(x)].length<=max;
  function validate(text,sections=[],materials=[]){
    if(typeof text!=="string"||text.length>500000)throw Error("Use at most 500,000 characters per batch.");
    let raw;try{raw=JSON.parse(text)}catch{throw Error("Invalid JSON. Use the template and check quotes, commas and brackets.");}
    if(!Array.isArray(raw)||!raw.length||raw.length>30)throw Error("Use an array of 1–30 sections.");
    let count=0,newCount=0;const positions=new Set(),titles=new Set(), clean=[];
    for(const [i,s] of raw.entries()){
      const label="Section "+(i+1);
      if(!fields(s,["position","title","notes"])||!validOrder(s.position)||!checkText(s.title,180)||!Array.isArray(s.notes)||!s.notes.length)throw Error(label+": position (1–9999), title and notes are required.");
      const title=trim(s.title),key=normalize(title);
      if(positions.has(s.position)||titles.has(key))throw Error(label+": duplicate section position or title.");
      positions.add(s.position);titles.add(key);
      const existing=sections.find(a=>a.position===s.position);
      if(existing&&normalize(existing.title)!==key)throw Error(label+": position "+s.position+" is already used by "+existing.title+".");
      if(sections.some(a=>a.position!==s.position&&normalize(a.title)===key))throw Error(label+": title already exists at another position.");
      if(!existing)newCount++;
      const notes=[],orders=new Set(),noteTitles=new Set(),old=existing?materials.filter(m=>m.section_id===existing.id):[];
      for(const [j,n] of s.notes.entries()){
        const where=label+", note "+(j+1);count++;
        if(count>100)throw Error("Use no more than 100 written notes per batch.");
        if(!fields(n,["order","title","body"])||!validOrder(n.order)||!checkText(n.title,180)||!checkText(n.body,20000))throw Error(where+": order (1–9999), title and written body (1–20,000 characters) are required.");
        const nt=normalize(n.title);
        if(orders.has(n.order)||noteTitles.has(nt)||old.some(m=>m.item_order===n.order||normalize(m.title)===nt))throw Error(where+": duplicate note title or occupied order. Existing notes will not be overwritten.");
        orders.add(n.order);noteTitles.add(nt);
        notes.push({order:n.order,title:trim(n.title),body:trim(n.body)});
      }
      clean.push({position:s.position,title,notes:notes.sort((a,b)=>a.order-b.order)});
    }
    return {data:clean.sort((a,b)=>a.position-b.position),count,newCount};
  }
  window.AcademyBulkNotes={validate};
  const $=id=>document.getElementById(id),dialog=$("bulk-notes-dialog");if(!dialog)return;
  let context=null,prepared=null,busy=false,openToken=0;
  const input=$("bulk-notes-input"),status=$("bulk-notes-status"),preview=$("bulk-notes-preview"),save=$("bulk-notes-save"),file=$("bulk-notes-file");
  const setStatus=(message,error=false)=>{status.textContent=message;status.dataset.kind=error?"error":"info"};
  const resetPreview=()=>{prepared=null;save.disabled=true;preview.replaceChildren();setStatus("Validate the batch before importing.")};
  const template=[{position:10,title:"Topic title",notes:[{order:10,title:"Definition",body:"YOUR WRITTEN NOTES HERE"}]}];
  const close=()=>{if(busy)return;openToken++;context=null;dialog.close();input.value="";file.value="";resetPreview()};
  function open(ctx){
    if(busy)return;openToken++;context=ctx;input.value="";file.value="";resetPreview();$("bulk-notes-scope").textContent=ctx.courseName+" · "+ctx.topic;
    dialog.showModal();
  }
  function validateUI(){
    if(!context||busy)return;resetPreview();
    try{
      prepared=validate(input.value,context.sections,context.materials);
      if(prepared.data.some(s=>s.title==="Topic title"||s.notes.some(n=>n.body==="YOUR WRITTEN NOTES HERE")))throw Error("Replace the template placeholders with your own content.");
      const h=document.createElement("p");h.textContent=prepared.count+" draft notes · "+prepared.data.length+" sections ("+prepared.newCount+" new). No existing notes will be changed.";preview.append(h);
      for(const s of prepared.data){
        const section=document.createElement("section"),heading=document.createElement("h4");heading.textContent=s.position+". "+s.title;section.append(heading);
        for(const n of s.notes){const details=document.createElement("details"),summary=document.createElement("summary"),body=document.createElement("p");summary.textContent=n.order+". "+n.title;if(window.AcademyMath)window.AcademyMath.setText(body,n.body);else body.textContent=n.body;details.append(summary,body);section.append(details)}
        preview.append(section);
      }
      save.disabled=false;setStatus("Batch validated. Expand each note to review before importing.");
    }catch(e){prepared=null;setStatus(e.message,true)}
  }
  $("bulk-notes-template").onclick=()=>{if(!busy){input.value=JSON.stringify(template,null,2);resetPreview()}};
  $("bulk-notes-close").onclick=close;dialog.addEventListener("cancel",e=>{e.preventDefault();close()});
  input.addEventListener("input",resetPreview);
  file.addEventListener("change",async()=>{const selected=file.files?.[0], token=openToken;if(!selected||busy)return;resetPreview();try{if(selected.size>2000000)throw Error("Choose a JSON file smaller than 2 MB.");const value=await selected.text();if(token!==openToken)return;input.value=value;resetPreview()}catch(e){if(token===openToken)setStatus(e.message,true)}});
  $("bulk-notes-validate").onclick=validateUI;
  save.onclick=async()=>{
    if(!context||!prepared||busy)return;
    if(!confirm("Import "+prepared.count+" notes as private drafts? Existing materials will not be replaced."))return;
    const ctx=context,batch=prepared.data;
    busy=true;save.disabled=true;input.disabled=file.disabled=true;$("bulk-notes-validate").disabled=$("bulk-notes-template").disabled=$("bulk-notes-close").disabled=true;
    setStatus("Importing drafts…");
    try{
      const r=await ctx.api.rpc("import_chapter_notes",{p_course:ctx.course,p_topic:ctx.topic,p_sections:batch});
      if(r.error)throw r.error;
      prepared=null;input.value="";file.value="";preview.replaceChildren();
      const msg=(r.data?.notes??batch.reduce((n,s)=>n+s.notes.length,0))+" notes imported as drafts. Review them in Chapter preview & quality check.";
      try{const state=await ctx.reload();Object.assign(ctx,state);setStatus(msg)}catch{context=null;setStatus(msg+" Refresh the admin page before another batch.")};
    }catch(e){prepared=null;preview.replaceChildren();setStatus((e.code==="PGRST202"?"Run chapter-bulk-setup.sql in Supabase first.": "Import not confirmed. "+(e.message||"Reload to check before retrying.")),true)}
    finally{busy=false;input.disabled=file.disabled=false;$("bulk-notes-validate").disabled=$("bulk-notes-template").disabled=$("bulk-notes-close").disabled=false;save.disabled=true;}
  };
  window.AcademyBulkNotes.open=open;window.AcademyBulkNotes.close=close;
})();
