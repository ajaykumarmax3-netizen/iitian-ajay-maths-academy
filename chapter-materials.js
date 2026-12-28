"use strict";
(async()=>{
  const A=window.AcademyStudent,api=A?.api,PDF=window.AcademyPDF,parent=document.querySelector("#lesson-content"),query=new URLSearchParams(location.search);
  const course=query.get("level"),topic=query.get("topic");
  if(!api||!parent||!window.ACADEMY_CHAPTERS?.[course]?.some(x=>x[0]===topic))return;
  const S=window.AcademyStructure;
  const types={video:"Video lecture",notes:"Notes",pdf:"PDF",pyq:"PYQ",question:"Practice question"};
  const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null){if(window.AcademyMath)window.AcademyMath.setText(e,text);else e.textContent=text;}if(cls)e.className=cls;return e};
  const box=make("section",null,"lesson-box");box.hidden=true;
  const get=fields=>api.from("academy_materials").select(fields).eq("course",course).eq("topic",topic).eq("published",true).order("created_at",{ascending:true});
  try{
    const base="id,kind,title,body,url,created_at",pdf=",pdf_path,pdf_name,pdf_bytes",structure=",section_id,item_order";
    let r=await get(base+pdf+(S?structure:"")), structured=!!S&&!r.error;
    if(r.error&&S?.missing(r.error)){r=await get(base+pdf);structured=false;}
    if(r.error&&(/pdf_path|pdf_name|pdf_bytes/i.test(r.error.message||"")||["42703","PGRST204"].includes(r.error.code))){
      r=await get(base+(S?structure:""));structured=!!S&&!r.error;
      if(r.error&&S?.missing(r.error)){r=await get(base);structured=false;}
    }
    if(r.error||!r.data?.length)return;
    let sections=[];
    if(structured){try{
      const response=await api.from("academy_chapter_sections").select(S.fields).eq("course",course).eq("topic",topic).order("position");
      if(!response.error)sections=response.data||[];
    }catch{/* Render all published materials even if the section service fails. */}}
    const grouped=S?S.groups(sections,r.data):{sections:[],other:r.data};
    box.append(make("h2","Study materials"));
    const renderItem=(item,heading)=>{
      const card=make("article",null,"material-entry");card.append(make("span",types[item.kind]||"Resource","material-status"),make(heading,item.title));
      if(item.body)card.append(make("p",item.body,"material-body"));
      if(item.pdf_path&&PDF){
        const b=make("button","Download PDF","btn navy pdf-download-btn");b.type="button";
        const status=make("span","","pdf-download-status");status.setAttribute("role","status");
        b.onclick=()=>PDF.download(api,item.pdf_path,item.pdf_name,b,status);
        card.append(make("div",item.pdf_name+" • "+PDF.formatSize(item.pdf_bytes),"pdf-file-meta"),b,status);
      }else if(item.kind==="video"&&item.url&&window.AcademyVideo){window.AcademyVideo.add(card,item.url,item.title)}else if(item.url){try{const u=new URL(item.url);if(u.protocol==="https:"&&!u.username&&!u.password){const a=make("a",item.kind==="video"?"Watch lecture ↗":"Open resource ↗","btn navy");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";card.append(a,make("small"," "+u.hostname))}}catch{}}
      return card;
    };
    let outline=null;
    if(grouped.sections.length){
      outline=make("nav",null,"chapter-outline");
      outline.setAttribute("aria-label","Chapter contents");outline.append(make("h3","Chapter contents"));
      const ul=make("ul");
      for(const g of grouped.sections){
        const label=g.position+". "+g.title, id="section-"+g.id;
        const li=make("li"),a=make("a",label);a.href="#"+id;li.append(a);ul.append(li);
      }
      if(grouped.other.length){const li=make("li"),a=make("a","Additional materials");a.href="#section-additional";li.append(a);ul.append(li);}
      outline.append(ul);box.append(outline);
      for(const g of grouped.sections){
        const section=make("section",null,"chapter-section");section.id="section-"+g.id;
        section.append(make("h3",g.position+". "+g.title));
        for(const item of g.items)section.append(renderItem(item,"h4"));
        box.append(section);
      }
      if(grouped.other.length){
        const section=make("section",null,"chapter-section");section.id="section-additional";section.append(make("h3","Additional materials"));
        for(const item of grouped.other)section.append(renderItem(item,"h4"));box.append(section);
      }
    }else for(const item of grouped.other)box.append(renderItem(item,"h3"));
    box.hidden=false;
    const next=document.querySelector("#chapter-continue");
    if(next&&next.parentNode===parent)parent.insertBefore(box,next);else parent.append(box);
    if(outline&&window.AcademyTopicProgress)Promise.resolve(window.AcademyTopicProgress.attach({box,outline,sections:grouped.sections,course,topic,api})).catch(()=>{});
    const wanted=(location.hash||"").slice(1);
    if(wanted==="topic-progress"||wanted==="section-additional"||grouped.sections.some(s=>"section-"+s.id===wanted)){const target=document.getElementById(wanted);if(target)requestAnimationFrame(()=>target.scrollIntoView({block:"start"}));}
  }catch{/* Keep the existing starter chapter usable if the content service is unavailable. */}
})();
