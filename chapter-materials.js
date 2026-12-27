"use strict";
(async()=>{
  const A=window.AcademyStudent,api=A?.api,PDF=window.AcademyPDF,parent=document.querySelector("#lesson-content"),query=new URLSearchParams(location.search);
  const course=query.get("level"),topic=query.get("topic");
  if(!api||!parent||!window.ACADEMY_CHAPTERS?.[course]?.some(x=>x[0]===topic))return;
  const types={video:"Video lecture",notes:"Notes",pdf:"PDF",pyq:"PYQ",question:"Practice question"};
  const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null){if(window.AcademyMath)window.AcademyMath.setText(e,text);else e.textContent=text;}if(cls)e.className=cls;return e};
  const box=make("section",null,"lesson-box");box.hidden=true;
  const get=fields=>api.from("academy_materials").select(fields).eq("course",course).eq("topic",topic).eq("published",true).order("created_at",{ascending:true});
  try{
    let r=await get("kind,title,body,url,pdf_path,pdf_name,pdf_bytes");
    if(r.error&&(/pdf_path|pdf_name|pdf_bytes/i.test(r.error.message||"")||["42703","PGRST204"].includes(r.error.code)))r=await get("kind,title,body,url");
    if(r.error||!r.data?.length)return;
    box.append(make("h2","Study materials"));
    for(const item of r.data){
      const card=make("article",null,"material-entry");card.append(make("span",types[item.kind]||"Resource","material-status"),make("h3",item.title));
      if(item.body)card.append(make("p",item.body,"material-body"));
      if(item.pdf_path&&PDF){
        const b=make("button","Download PDF","btn navy pdf-download-btn");b.type="button";
        const status=make("span","","pdf-download-status");status.setAttribute("role","status");
        b.onclick=()=>PDF.download(api,item.pdf_path,item.pdf_name,b,status);
        card.append(make("div",item.pdf_name+" • "+PDF.formatSize(item.pdf_bytes),"pdf-file-meta"),b,status);
      }else if(item.kind==="video"&&item.url&&window.AcademyVideo){window.AcademyVideo.add(card,item.url,item.title)}else if(item.url){try{const u=new URL(item.url);if(u.protocol==="https:"&&!u.username&&!u.password){const a=make("a",item.kind==="video"?"Watch lecture ↗":"Open resource ↗","btn navy");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";card.append(a,make("small"," "+u.hostname))}}catch{}}
      box.append(card);
    }
    box.hidden=false;parent.append(box);
  }catch{/* Keep the existing starter chapter usable if the content service is unavailable. */}
})();
