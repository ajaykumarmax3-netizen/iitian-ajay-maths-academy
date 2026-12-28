"use strict";
(() => {
  const A=window.AcademyStudent, api=A?.api, chapters=window.ACADEMY_CHAPTERS, PDF=window.AcademyPDF;
  const $=s=>document.querySelector(s), el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null){if(window.AcademyMath)window.AcademyMath.setText(e,text);else e.textContent=text;}if(cls)e.className=cls;return e};
  const kinds={video:"Video lecture",notes:"Notes",pdf:"PDF",pyq:"PYQ",question:"Practice question"};
  const form=$("#material-form"), status=$("#admin-status"), list=$("#material-list"), fileInput=$("#material-pdf");
  const S=window.AcademyStructure;
  const legacyFields="id,course,topic,kind,title,body,url,published,created_at";
  let items=[], editing=null, retainedPDF=null, busy=false, pdfReady=false, structured=false, sections=[], sectionBusy=false, sectionError=false, authorized=false;
  const message=(text,kind="info")=>{status.hidden=!text;status.dataset.kind=kind;status.textContent=text};
  function options(select, values){select.replaceChildren(...values.map(([v,t])=>{const o=el("option",t);o.value=v;return o}));}
  function topics(){options($("#material-topic"),chapters[$("#material-course").value].map(x=>[x[0],x[0]]));}
  const scope=()=>({course:$("#material-course").value,topic:$("#material-topic").value});
  const scoped=()=>{const {course,topic}=scope();return sections.filter(x=>x.course===course&&x.topic===topic).sort((a,b)=>a.position-b.position);};
  function sectionMessage(text){$("#section-status").textContent=text;}
  function syncSectionEditor(){
    if(!structured)return;
    const current=scoped().find(x=>x.id===$("#material-section").value);
    $("#section-title").value=current?.title||"";
    $("#section-position").value=current?.position||Math.min(9999,(scoped().at(-1)?.position||0)+1);
    $("#section-save").textContent=current?"Update section":"Create section";
    $("#section-delete").hidden=!current;
  }
  function syncSections(selected="",order=10){
    $("#chapter-structure").hidden=!structured;
    $("#structure-setup-needed").hidden=structured;
    if(!structured)return;
    $("#material-order").value=order;
    options($("#material-section"),[["","Unassigned / additional material"],...scoped().map(x=>[x.id,x.position+". "+x.title])]);
    if(scoped().some(x=>x.id===selected))$("#material-section").value=selected;
    syncSectionEditor();
    sectionMessage(sectionError?"Sections could not load. Refresh before saving materials.":"");
  }
  async function fetchSections(){
    const result=[];
    for(let offset=0;;offset+=500){
      const r=await api.from("academy_chapter_sections").select(S.fields).order("id").range(offset,offset+499);
      if(r.error)throw r.error;
      result.push(...(r.data||[]));
      if((r.data||[]).length<500)return result;
    }
  }
  async function sectionWrite(remove=false){
    if(!structured||busy||sectionBusy||sectionError)return;
    const selected=$("#material-section").value, current=scoped().find(x=>x.id===selected);
    const {course,topic}=scope(), prevOrder=$("#material-order").value;
    const title=$("#section-title").value.trim();
    let position;
    if(remove){
      if(!current||!confirm("Delete this empty section? Sections containing materials cannot be deleted. Any saved topic progress for this section will also be removed."))return;
    }else{
      if(!title){sectionMessage("Enter a section title.");return;}
      try{position=S.order($("#section-position").value)}catch(e){sectionMessage(e.message);return;}
      if(scoped().some(x=>x.id!==selected&&x.position===position)){sectionMessage("That position is occupied. Choose an unused position.");return;}
    }
    sectionBusy=true;
    for(const id of ["#section-save","#section-new","#section-delete","#save-material","#material-course","#material-topic","#material-section","#cancel-edit"])$(id).disabled=true;
    let saved=false;
    try{
      sectionMessage("Saving section…");
      const base=api.from("academy_chapter_sections");
      const q=remove?base.delete().eq("id",selected):current?base.update({title,position}).eq("id",selected):base.insert({course,topic,title,position});
      const r=await q.select("id").single();
      if(r.error)throw r.error;
      saved=true;sections=await fetchSections();sectionError=false;syncSections(remove?"":r.data.id,prevOrder);render();
      sectionMessage(remove?"Empty section deleted.":current?"Section updated.":"Section created. Add materials when ready.");
    }catch(e){
      if(saved){sectionError=true;sectionMessage("Change saved, but sections could not reload. Refresh the page.");}
      else sectionMessage(e.code==="23503"?"This section contains materials. Move or unassign them first.":e.code==="23505"?"That position is already occupied. Refresh and choose an unused position.":"Could not save section. "+(e.message||"Try again."));
    }finally{
      sectionBusy=false;
      for(const id of ["#section-save","#section-new","#section-delete","#save-material","#material-course","#material-topic","#material-section","#cancel-edit"])$(id).disabled=false;
    }
  }
  function syncPDF(){
    const picked=fileInput.files?.[0], attached=$("#attached-pdf");
    $("#pdf-upload-field").hidden=!pdfReady;
    $("#pdf-setup-needed").hidden=pdfReady;
    attached.hidden=!retainedPDF;$("#clear-pdf").hidden=!retainedPDF&&!picked;
    attached.textContent=retainedPDF?"Attached: "+retainedPDF.pdf_name+" ("+PDF.formatSize(retainedPDF.pdf_bytes)+")":"";
    $("#pdf-upload-hint").textContent=picked?"Selected: "+picked.name+" ("+PDF.formatSize(picked.size)+")"+(retainedPDF?" — replaces current PDF when saved.":""):"";
  }
  function reset(){editing=null;retainedPDF=null;form.reset();window.AcademyMath?.clearPreview($("#material-math-preview"));topics();$("#editor-heading").textContent="Add study material";$("#save-material").textContent="Save material";$("#cancel-edit").hidden=true;syncPDF();syncSections();}
  function url(value){if(!value)return null;let u;try{u=new URL(value)}catch{throw Error("Enter a valid HTTPS link.");}if(u.protocol!=="https:"||!u.hostname||u.username||u.password)throw Error("Use a valid HTTPS link without credentials.");return u.href;}
  function button(text,cls,handler){const b=el("button",text,"btn "+cls);b.type="button";b.onclick=handler;return b;}
  function render(){
    const q=$("#material-search").value.trim().toLowerCase(), course=$("#filter-course").value;
    const rows=items.filter(x=>(!course||course===x.course)&&(!q||[x.title,x.topic,x.body,kinds[x.kind],x.pdf_name].join(" ").toLowerCase().includes(q)));
    $("#resource-count").textContent=items.length+" total · "+items.filter(x=>x.published).length+" published";
    list.replaceChildren();
    if(!rows.length){list.append(el("p",items.length?"No matching materials.":"No materials yet. Add a lecture, notes or PYQ to get started.","admin-empty"));return;}
    rows.forEach(x=>{
      const card=el("article",null,"admin-item"), badge=el("span",x.published?"Published":"Draft","material-status"+(x.published?" live":""));
      card.append(badge,el("h3",x.title),el("small",A.courseNames[x.course]+" • "+x.topic+" • "+kinds[x.kind]));
      const linked=sections.find(s=>s.id===x.section_id);
      if(linked)card.append(el("p","Section "+linked.position+": "+linked.title+" · item "+(x.item_order||10),"field-hint"));
      if(x.body)card.append(el("p",x.body.length>180?x.body.slice(0,180)+"…":x.body));
      if(x.pdf_path&&PDF){
        const fileStatus=el("span","","pdf-download-status");fileStatus.setAttribute("role","status");
        const download=button("Download PDF","navy pdf-download-btn",()=>PDF.download(api,x.pdf_path,x.pdf_name,download,fileStatus));
        card.append(el("div",x.pdf_name+" • "+PDF.formatSize(x.pdf_bytes),"pdf-file-meta"),download,fileStatus);
      }
      const actions=el("div",null,"admin-actions");
      actions.append(button("Edit","navy",()=>edit(x)),button(x.published?"Unpublish":"Publish","gold",()=>changePublished(x)),button("Delete","admin-danger",()=>remove(x)));
      card.append(actions);
      if(x.published){const a=el("a","View chapter →","text-link admin-preview");a.href="article.html?level="+encodeURIComponent(x.course)+"&topic="+encodeURIComponent(x.topic);a.target="_blank";a.rel="noopener";card.append(a);}
      list.append(card);
    });
  }
  async function load(keep=null){
    const pdfFields=",pdf_path,pdf_name,pdf_bytes", structureFields=",section_id,item_order";
    const read=async fields=>{
      const data=[];
      for(let offset=0;;offset+=500){
        const r=await api.from("academy_materials").select(fields).order("created_at",{ascending:false}).order("id").range(offset,offset+499);
        if(r.error)return r;
        data.push(...(r.data||[]));if((r.data||[]).length<500)return {data,error:null};
      }
    };
    let r=S?await read(legacyFields+pdfFields+structureFields):await read(legacyFields+pdfFields);
    structured=!!S&&!r.error;pdfReady=!r.error&&!!PDF;
    if(r.error&&S?.missing(r.error)){
      r=await read(legacyFields+pdfFields);
      pdfReady=!r.error&&!!PDF;
    }
    if(r.error&&(/pdf_path|pdf_name|pdf_bytes/i.test(r.error.message||"")||["42703","PGRST204"].includes(r.error.code))){
      r=S?await read(legacyFields+structureFields):await read(legacyFields);
      structured=!!S&&!r.error;pdfReady=false;
      if(r.error&&S?.missing(r.error)){r=await read(legacyFields);structured=false;}
    }
    if(r.error)throw r.error;
    items=r.data||[];sections=[];sectionError=false;
    if(structured){
      try{sections=await fetchSections();}
      catch(e){sectionError=true;}
    }
    render();syncPDF();syncSections(keep?.section_id||"",keep?.item_order||10);
  }
  function edit(x){
    if(busy||sectionBusy)return;editing=x.id;retainedPDF=x.pdf_path?{pdf_path:x.pdf_path,pdf_name:x.pdf_name,pdf_bytes:x.pdf_bytes}:null;fileInput.value="";
    $("#material-course").value=x.course;topics();$("#material-topic").value=x.topic;$("#material-kind").value=x.kind;$("#material-title").value=x.title;$("#material-body").value=x.body;window.AcademyMath?.clearPreview($("#material-math-preview"));$("#material-url").value=x.url||"";$("#material-published").checked=x.published;$("#editor-heading").textContent="Edit material";$("#save-material").textContent="Save changes";$("#cancel-edit").hidden=false;syncPDF();syncSections(x.section_id||"",x.item_order||10);$("#material-title").focus();
  }
  async function cleanup(path){if(!path)return "";try{const r=await api.storage.from(PDF.bucket).remove([path]);return r.error?" The previous file may remain in private storage; check Storage.":"";}catch{return " The previous file may remain in private storage; check Storage.";}}
  async function write(action,success,keep=null){
    if(busy||sectionBusy)return;busy=true;$("#save-material").disabled=true;
    try{
      message("Saving…");const warning=await action();reset();
      if(keep){$("#material-course").value=keep.course;topics();$("#material-topic").value=keep.topic;syncSections(keep.section_id||"",keep.item_order||10);}
      try{await load(keep);message(success+(warning||""),"success");}
      catch{message(success+" Refresh to reload your materials."+(warning||""),"success");}
    }catch(e){message("Could not save. "+String(e.message||"Please try again."),"error");}
    finally{busy=false;$("#save-material").disabled=false;}
  }
  function changePublished(x){write(async()=>{const r=await api.from("academy_materials").update({published:!x.published}).eq("id",x.id).select("id").single();if(r.error)throw r.error;},x.published?"Material unpublished.":"Material published to the chapter page.");}
  function remove(x){
    if(busy||sectionBusy||!confirm("Delete this material permanently"+(x.pdf_path?" and remove its uploaded PDF":"")+"?"))return;
    write(async()=>{const r=await api.from("academy_materials").delete().eq("id",x.id).select("id").single();if(r.error)throw r.error;return x.pdf_path?cleanup(x.pdf_path):"";},"Material deleted.");
  }
  async function validateFile(file){
    if(!file)return;
    if(!PDF||!pdfReady)throw Error("Complete the PDF storage setup first.");
    if(!/\.pdf$/i.test(file.name)||file.type&&file.type!=="application/pdf")throw Error("Choose a PDF file.");
    if(file.size<=0||file.size>PDF.maxBytes)throw Error("Choose a PDF between 1 byte and 20 MB.");
    const h=new Uint8Array(await file.slice(0,5).arrayBuffer());
    if(String.fromCharCode(...h)!=="%PDF-")throw Error("This file does not appear to be a valid PDF.");
  }
  function filename(file){const n=PDF.safeName(file.name);return n.length<=180?n:n.slice(0,176)+".pdf";}
  async function saveMaterial(data,id,file,existing,oldPath){
    let newPath=null, saved=false, warning="";
    try{
      if(file){
        newPath=crypto.randomUUID()+".pdf";message("Uploading PDF…");
        const uploaded=await api.storage.from(PDF.bucket).upload(newPath,file,{contentType:"application/pdf",cacheControl:"0",upsert:false});
        if(uploaded.error)throw uploaded.error;
        existing={pdf_path:newPath,pdf_name:filename(file),pdf_bytes:file.size};
      }
      if(pdfReady)Object.assign(data,existing||{pdf_path:null,pdf_name:null,pdf_bytes:null});
      message("Saving material…");
      const r=await (id?api.from("academy_materials").update(data).eq("id",id).select("id").single():api.from("academy_materials").insert(data).select("id").single());
      if(r.error)throw r.error;saved=true;
      if(oldPath&&oldPath!==data.pdf_path)warning=await cleanup(oldPath);
      return warning;
    }catch(e){
      if(newPath&&!saved){const note=await cleanup(newPath);if(note)throw Error(String(e.message||"Upload failed.")+note);}
      throw e;
    }
  }
  async function init(){
    if(!api||!chapters){$("#admin-loading").hidden=true;message("The admin service could not load. Refresh the page.","error");return;}
    try{
      const user=await A.verifiedUser();
      if(!user){$("#admin-gate").hidden=false;$("#gate-heading").textContent="Sign in as academy owner";$("#gate-body").textContent="Use your authorized academy account on the student login page, then return here.";return;}
      const role=await api.from("academy_admins").select("user_id").eq("user_id",user.id).maybeSingle();
      if(role.error){message("Admin database setup is incomplete. Run admin-setup.sql in Supabase, then refresh.","error");return;}
      if(!role.data){$("#admin-gate").hidden=false;$("#gate-heading").textContent="Admin access required";$("#gate-body").textContent="Your account does not have permission to manage academy content.";return;}
      $("#admin-email").textContent=user.email||"Academy owner";
      options($("#material-course"),Object.entries(A.courseNames));options($("#filter-course"),[["","All courses"],...Object.entries(A.courseNames)]);
      options($("#material-kind"),Object.entries(kinds));reset();
      const params=new URLSearchParams(location.search),selectedCourse=params.get("level"),selectedTopic=params.get("topic");
      const selected=Object.hasOwn(chapters,selectedCourse)&&chapters[selectedCourse]?.some(x=>x[0]===selectedTopic);
      if(selected){$("#material-course").value=selectedCourse;topics();$("#material-topic").value=selectedTopic;}
      await load();
      authorized=true;$("#admin-portal").hidden=false;$("#sign-out-admin").hidden=false;
      if(selected&&location.hash==="#material-form")form.scrollIntoView?.({block:"start"});
      api.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_OUT"||(event==="SIGNED_IN"&&session?.user?.id&&session.user.id!==user.id)){authorized=false;window.AcademyQuality?.close();window.AcademyBulkNotes?.close();window.AcademyBulkPublish?.close(true);location.replace("login.html")}});
    }catch(e){message("Admin dashboard unavailable. "+String(e.message||"Please try again."),"error");}
    finally{$("#admin-loading").hidden=true;}
  }
  function openReview(current=false){
    if(!authorized||busy||sectionBusy||!window.AcademyQuality)return;
    const {course,topic}=scope(),file=fileInput.files?.[0];
    const candidate=current?{id:editing||"unsaved",course,topic,kind:$("#material-kind").value,title:$("#material-title").value,body:$("#material-body").value,url:$("#material-url").value.trim(),section_id:structured?$("#material-section").value||null:null,item_order:structured?Number($("#material-order").value):10,published:false,...(!file&&retainedPDF?retainedPDF:{}),pending_pdf:file?{name:file.name,size:file.size,type:file.type}:null}:null;
    window.AcademyQuality.open({courseName:A.courseNames[course],topic,sections:scoped(),materials:items.filter(x=>x.course===course&&x.topic===topic),candidate,structureReady:structured&&!sectionError,api,PDF,kinds});
  }
  $("#bulk-notes-open").addEventListener("click",()=>{
    if(!authorized||busy||sectionBusy||!window.AcademyBulkNotes)return;
    if(!structured||sectionError){message("Complete the chapter structure setup and refresh before importing.","error");return;}
    const {course,topic}=scope();
    window.AcademyBulkNotes.open({course,topic,courseName:A.courseNames[course],sections:scoped(),materials:items.filter(x=>x.course===course&&x.topic===topic),api,
      reload:async()=>{await load();if(!structured||sectionError)throw Error("Sections could not reload.");return {sections:scoped(),materials:items.filter(x=>x.course===course&&x.topic===topic)}}
    });
  });
  $("#bulk-publish-open").addEventListener("click",()=>{
    if(!authorized||busy||sectionBusy||!window.AcademyBulkPublish)return;
    if(editing){message("Finish or cancel editing the current material before bulk publishing.","error");return;}
    const {course,topic}=scope();
    if(!chapters[course]?.some(x=>x[0]===topic)){message("Choose a valid chapter first.","error");return;}
    window.AcademyBulkPublish.open({course,topic,courseName:A.courseNames[course],sections:scoped(),api,
      onPublished:(published,notice)=>{
        // Update only confirmed rows in the dashboard's view. Do not reset the material editor
        // or perform any further database writes.
        const changed=new Map(published.map(x=>[x.id,{...x,published:true}]));
        items=items.map(x=>changed.get(x.id)||x);
        const known=new Set(items.map(x=>x.id));
        for(const x of changed.values())if(!known.has(x.id))items.push(x);
        render();message(notice,"success");
      }
    });
  });
  $("#review-chapter-button").addEventListener("click",()=>openReview(false));
  $("#review-material-button").addEventListener("click",()=>openReview(true));
  $("#material-course").addEventListener("change",()=>{topics();syncSections();});
  $("#material-topic").addEventListener("change",()=>syncSections());
  $("#material-section").addEventListener("change",()=>{syncSectionEditor();sectionMessage("");});
  $("#section-new").addEventListener("click",()=>{if(!sectionBusy){$("#material-section").value="";syncSectionEditor();sectionMessage("");$("#section-title").focus();}});
  $("#section-save").addEventListener("click",()=>sectionWrite());
  $("#section-delete").addEventListener("click",()=>sectionWrite(true));
  $("#material-search").addEventListener("input",render);
  $("#filter-course").addEventListener("change",render);
  $("#cancel-edit").addEventListener("click",()=>{if(!busy&&!sectionBusy)reset()});
  fileInput.addEventListener("change",()=>{if(busy)return;syncPDF();});
  $("#clear-pdf").addEventListener("click",()=>{if(busy)return;retainedPDF=null;fileInput.value="";syncPDF();});
  $("#sign-out-admin").addEventListener("click",async()=>{if(!api||busy)return;const result=await api.auth.signOut();if(result.error)message("Could not sign out. Try again.","error");else location.replace("login.html")});
  form.addEventListener("submit",e=>{
    e.preventDefault();if(busy||sectionBusy)return;
    try{
      const course=$("#material-course").value,topic=$("#material-topic").value,kind=$("#material-kind").value;
      const title=$("#material-title").value.trim(),body=$("#material-body").value.trim(),resourceUrl=url($("#material-url").value.trim());
      const file=fileInput.files?.[0], existing=retainedPDF?{...retainedPDF}:null, hasPDF=!!file||!!existing;
      if(!chapters[course]?.some(x=>x[0]===topic)||!Object.hasOwn(kinds,kind)||!title)throw Error("Choose a chapter, content type and title.");
      if(hasPDF&&resourceUrl)throw Error("Use either a PDF file or an HTTPS link, not both. Clear the resource link to upload.");
      if(kind==="video"&&hasPDF)throw Error("Choose PDF, Notes, PYQ or Practice question for a PDF attachment.");
      if(!body&&!resourceUrl&&!hasPDF)throw Error("Enter notes, a question, a link or upload a PDF.");
      if(kind==="video"&&!resourceUrl||kind==="pdf"&&!resourceUrl&&!hasPDF)throw Error("Video needs a link; PDF needs a file or link.");
      const data={course,topic,kind,title,body,url:resourceUrl,published:$("#material-published").checked};
      if(structured){
        if(sectionError)throw Error("Sections could not load. Refresh before saving.");
        const section_id=$("#material-section").value||null;
        if(section_id&&!scoped().some(x=>x.id===section_id))throw Error("Choose a section in this chapter.");
        Object.assign(data,{section_id,item_order:S.order($("#material-order").value)});
      }
      const id=editing, oldPath=items.find(x=>x.id===id)?.pdf_path||null;
      write(async()=>{await validateFile(file);return saveMaterial(data,id,file,existing,oldPath);},data.published?"Material saved and published.":"Draft saved. It is not visible to students.",{course,topic,section_id:data.section_id,item_order:data.section_id&&!id?Math.min(9999,data.item_order+10):data.item_order});
    }catch(e){message(e.message,"error");}
  });
  init();
})();
