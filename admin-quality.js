"use strict";
(()=>{
  const S=window.AcademyStructure,M=window.AcademyMath;
  const $=id=>document.getElementById(id);
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  const safeURL=value=>{if(!value)return null;try{const u=new URL(value);return u.protocol==="https:"&&u.hostname&&!u.username&&!u.password?u:null}catch{return null;}};
  const norm=v=>String(v??"").trim().replace(/\s+/g," ").toLowerCase();
  const order=(a,b)=>String(a.created_at||"").localeCompare(String(b.created_at||""))||String(a.id||"").localeCompare(String(b.id||""));
  const mathLeftover=value=>{if(!M?.split)return false;return M.split(value).some(p=>p.tex===undefined&&/\\[()[\]]|\$\$/.test(p.text));};
  function inspect(sections,materials,{structureReady=true,candidate=null}={}){
    const findings=[],push=(kind,label,detail)=>findings.push({kind,label,detail});
    const ids=new Set(sections.map(s=>s.id)),all=materials.filter(x=>!candidate||x.id!==candidate.id).concat(candidate?[candidate]:[]);
    const seenTitle=new Map(),seenOrder=new Map();
    if(!structureReady)push("review","Chapter structure unavailable","Refresh or complete the section setup. This preview may show materials without their section names.");
    if(!all.length)push("review","No materials yet","Add your written notes and examples when ready.");
    if(!candidate&&structureReady){
      if(all.length&&!sections.length)push("review","No topic sections","Create sections when you are ready to organize the chapter.");
      for(const s of sections){
        const assigned=all.filter(x=>x.section_id===s.id);
        if(!assigned.length)push("review",s.position+". "+s.title,"Empty section; it will not appear to students.");
        else if(!assigned.some(x=>x.published))push("info",s.position+". "+s.title,"Draft-only section; it is hidden from students.");
        if(assigned.length&&!assigned.some(x=>x.kind==="notes"&&String(x.body||"").trim()))push("review",s.position+". "+s.title,"No written notes yet. Add a clear explanation when ready.");
      }
      const unassigned=all.filter(x=>!x.section_id).length;
      if(unassigned)push("info","Additional materials",unassigned+" material(s) are outside topic progress and the numbered outline.");
    }
    for(const x of all){
      if(candidate&&x!==candidate){
        if(norm(x.title))seenTitle.set((x.section_id||"additional")+"|"+norm(x.title),x);
        if(x.section_id)seenOrder.set(x.section_id+"|"+Number(x.item_order||10),x);
        continue;
      }
      const label=String(x.title||"").trim()||"Untitled material",body=String(x.body||"").trim(),url=safeURL(x.url),pdf=!!x.pdf_path||!!x.pending_pdf;
      if(!String(x.title||"").trim())push("error",label,"Add a title.");
      if(x.title?.length>180||x.body?.length>20000)push("error",label,"Title or body is longer than the editor limit.");
      if(x.section_id&&structureReady&&!ids.has(x.section_id))push("error",label,"The selected section does not belong to this chapter.");
      if(x.section_id&&(!Number.isInteger(Number(x.item_order))||Number(x.item_order)<1||Number(x.item_order)>9999))push("error",label,"Enter a valid order from 1 to 9999.");
      if(x.url&&!url)push("error",label,"Resource link must be a valid HTTPS URL without credentials.");
      if(pdf&&x.url)push("error",label,"Use a PDF attachment or a resource link, not both.");
      if(x.kind==="video"&&(!url||pdf))push("error",label,"Video lectures need a valid link and no attached PDF.");
      if(x.kind==="pdf"&&!url&&!pdf)push("error",label,"PDF needs a resource link or an attached file.");
      if(!body&&!url&&!pdf)push("error",label,"No notes, valid resource link or PDF attached.");
      if(x.kind==="notes"&&!body)push("review",label,"Written explanation is empty.");
      if(x.pending_pdf&&(x.pending_pdf.size<=0||x.pending_pdf.size>20*1024*1024||!/\.pdf$/i.test(x.pending_pdf.name)||x.pending_pdf.type&&x.pending_pdf.type!=="application/pdf"))push("error",label,"Choose a non-empty PDF file up to 20 MB.");
      if(x.pdf_path&&(!x.pdf_name||!(Number(x.pdf_bytes)>0)))push("review",label,"Uploaded PDF metadata is incomplete; check the download.");
      if(mathLeftover(x.title)||mathLeftover(x.body))push("review",label,"Possible unmatched or unsupported math delimiters. Check the preview.");
      const key=(x.section_id||"additional")+"|"+norm(x.title);
      if(norm(x.title)&&seenTitle.has(key))push("review",label,"Another material in this section has the same title.");
      else seenTitle.set(key,x);
      if(x.section_id){const k=x.section_id+"|"+Number(x.item_order||10);if(seenOrder.has(k))push("review",label,"Shares an item order with another material; use different order numbers for a clear sequence.");else seenOrder.set(k,x);}
    }
    return findings;
  }
  let snapshot=null,generation=0;
  function close(){
    generation++;snapshot=null;
    const d=$("chapter-review-dialog");if(!d)return;
    if(d.open)d.close();$("review-content").replaceChildren();$("review-issues").replaceChildren();$("review-math-status").textContent="";$("review-checklist").replaceChildren();
  }
  function open(data){
    const d=$("chapter-review-dialog");if(!d)return;
    snapshot=data;
    $("review-heading").textContent=data.candidate?"Preview current material":"Chapter preview & quality review";
    $("review-scope").textContent=data.courseName+" · "+data.topic;
    $("review-visibility-label").hidden=!!data.candidate;$("review-visibility").value="all";
    if(!d.open)d.showModal();render();
  }
  function render(){
    if(!snapshot)return;const g=++generation,data=snapshot;
    const {sections,materials,candidate,structureReady,api,PDF,kinds}=data;
    const publishedOnly=!candidate&&$("review-visibility").value==="published";
    const visible=(candidate?[candidate]:materials.filter(x=>!publishedOnly||x.published)).slice().sort(order);
    const visibleSections=publishedOnly?sections.filter(s=>visible.some(x=>x.section_id===s.id)):sections;
    const issues=inspect(visibleSections,publishedOnly?visible:materials,{structureReady,candidate});
    $("review-mode-note").textContent=candidate?"Unsaved editor preview. Nothing is uploaded, saved or published.":publishedOnly?"Published study materials in student reading order. Drafts are hidden.":"Private review of saved drafts and published materials. Students cannot see drafts.";
    $("review-counts").textContent=candidate?"1 material in preview":publishedOnly?visible.length+" published materials · "+visibleSections.length+" visible sections":materials.filter(x=>x.published).length+" published · "+materials.filter(x=>!x.published).length+" drafts · "+sections.length+" sections";
    const results=$("review-issues"),content=$("review-content"),mathStatus=$("review-math-status");results.replaceChildren();content.replaceChildren();
    const tasks=[];
    function writeMath(node,value,label){
      if(M?.setText)tasks.push(Promise.resolve(M.setText(node,value)).then(r=>({label,...r})).catch(()=>({label,unavailable:true})));else node.textContent=String(value??"");
    }
    function issue(x){const b=el("li",null,"quality-issue "+x.kind);b.append(el("strong",(x.kind==="error"?"Fix: ":x.kind==="review"?"Review: ":"Info: ")+x.label),el("p",x.detail));results.append(b);}
    function displayIssues(extra=[]){results.replaceChildren();const all=issues.concat(extra);if(!all.length)results.append(el("li","No automatic issues found. Still check the mathematics and explanations manually.","quality-issue info"));else all.forEach(issue);}
    displayIssues();
    const title=(tag,value,cls)=>{const n=el(tag,null,cls);writeMath(n,value,String(value||""));return n;};
    function material(x,level){
      const card=el("article",null,"material-entry quality-material");
      if(!publishedOnly)card.append(el("span",candidate?"Unsaved preview":x.published?"Published":"Draft","material-status"+(!candidate&&x.published?" live":"")));
      card.append(el("span",kinds[x.kind]||"Resource","material-status"),title(level,x.title||"Untitled material"));
      if(!publishedOnly&&x.section_id)card.append(el("p","Item order: "+(x.item_order||10),"field-hint"));
      if(x.body){const body=el("p",null,"material-body");writeMath(body,x.body,x.title||"Untitled material");card.append(body);}
      if(x.pending_pdf)card.append(el("p","Selected PDF: "+x.pending_pdf.name+" (not uploaded yet)","pdf-file-meta"));
      else if(x.pdf_path){
        const status=el("span","","pdf-download-status");status.setAttribute("role","status");
        card.append(el("p",x.pdf_name||"Attached PDF","pdf-file-meta"));
        if(PDF&&api){const b=el("button","Check PDF download","btn navy");b.type="button";b.onclick=()=>PDF.download(api,x.pdf_path,x.pdf_name,b,status);card.append(b,status);}
      }
      if(x.url){const u=safeURL(x.url);if(u){const a=el("a",x.kind==="video"?"Check lecture link ↗":"Open resource ↗","btn navy");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";card.append(a,el("small"," "+u.hostname));}else card.append(el("p","Invalid resource link (not opened).","quality-invalid-link"));}
      return card;
    }
    const grouped=S?S.groups(visibleSections,visible):{sections:[],other:visible};
    if(grouped.sections.length){
      const outline=el("nav",null,"chapter-outline");outline.setAttribute("aria-label","Preview table of contents");outline.append(el("h3","Chapter contents"));
      const ul=el("ul");
      for(const s of grouped.sections){const li=el("li"),a=el("button",s.position+". "+s.title,"quality-jump");a.type="button";a.onclick=()=>document.getElementById("review-section-"+s.id)?.scrollIntoView({block:"nearest"});li.append(a);ul.append(li);}
      if(grouped.other.length){const li=el("li"),a=el("button","Additional materials","quality-jump");a.type="button";a.onclick=()=>document.getElementById("review-additional")?.scrollIntoView({block:"nearest"});li.append(a);ul.append(li);}
      outline.append(ul);content.append(outline);
      for(const s of grouped.sections){const node=el("section",null,"chapter-section");node.id="review-section-"+s.id;node.append(title("h3",s.position+". "+s.title));for(const x of s.items)node.append(material(x,"h4"));content.append(node);}
    }
    if(grouped.other.length){const node=el("section",null,grouped.sections.length?"chapter-section":"");node.id="review-additional";if(grouped.sections.length)node.append(el("h3","Additional materials"));for(const x of grouped.other)node.append(material(x,grouped.sections.length?"h4":"h3"));content.append(node);}
    if(!visible.length)content.append(el("p",publishedOnly?"No published study materials yet.":"No saved materials yet.","admin-empty"));
    mathStatus.textContent=tasks.length?"Checking the LaTeX preview…":"No LaTeX render checks available.";
    Promise.all(tasks).then(rows=>{
      if(!snapshot||generation!==g)return;
      const extra=[];for(const r of rows)if(r.invalid)extra.push({kind:"error",label:r.label,detail:r.invalid+" LaTeX expression(s) could not be rendered; source is shown."});
      if(rows.some(r=>r.unavailable))extra.push({kind:"review",label:"Math renderer unavailable",detail:"Reconnect and reopen the preview to verify LaTeX."});
      displayIssues(extra);
      const checked=rows.reduce((a,r)=>a+(r.rendered||0)+(r.invalid||0),0);
      mathStatus.textContent=rows.some(r=>r.unavailable)?"Math checking was incomplete.":checked?checked+" expression(s) checked. Syntax rendering is not a mathematical correctness check.":"No explicit math expressions detected.";
    });
    const manual=$("review-checklist");manual.replaceChildren();const checks=["Definition, explanation and examples are clear and accurate","Calculations, answers and solutions have been checked","Notes follow the intended teaching sequence","PDF downloads and lecture links work","Readability checked on mobile and desktop"];
    const state=el("p","0 of "+checks.length+" manual checks completed.","field-hint");state.setAttribute("aria-live","polite");const boxes=[];
    for(const t of checks){const label=el("label",null,"quality-check"),cb=el("input");cb.type="checkbox";boxes.push(cb);cb.onchange=()=>{state.textContent=boxes.filter(b=>b.checked).length+" of "+checks.length+" manual checks completed.";};label.append(cb,el("span",t));manual.append(label);}
    manual.append(state,el("p","Checklist is for this preview only. It does not publish or save content.","field-hint"));
  }
  function connect(){const d=$("chapter-review-dialog");if(!d)return;$("review-close").addEventListener("click",close);$("review-visibility").addEventListener("change",render);d.addEventListener("cancel",e=>{e.preventDefault();close();});}
  connect();window.AcademyQuality={inspect,open,close,safeURL};
})();
