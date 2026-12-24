"use strict";
(async()=>{
  const A=window.AcademyStudent,api=A?.api, parent=document.querySelector("#lesson-content"), query=new URLSearchParams(location.search);
  const course=query.get("level"),topic=query.get("topic");
  if(!api||!parent||!window.ACADEMY_CHAPTERS?.[course]?.some(x=>x[0]===topic))return;
  const types={video:"Video lecture",notes:"Notes",pdf:"PDF",pyq:"PYQ",question:"Practice question"};
  const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
  const box=make("section",null,"lesson-box");box.hidden=true;
  try{
    const r=await api.from("academy_materials").select("kind,title,body,url").eq("course",course).eq("topic",topic).eq("published",true).order("created_at",{ascending:true});
    if(r.error||!r.data?.length)return;
    box.append(make("h2","Study materials"));
    for(const item of r.data){
      const card=make("article",null,"material-entry");card.append(make("span",types[item.kind]||"Resource","material-status"),make("h3",item.title));
      if(item.body)card.append(make("p",item.body,"material-body"));
      if(item.url){try{const u=new URL(item.url);if(u.protocol==="https:"&&!u.username&&!u.password){const a=make("a",item.kind==="video"?"Watch lecture ↗":"Open resource ↗","btn navy");a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";card.append(a,make("small"," "+u.hostname))}}catch{}}
      box.append(card);
    }
    box.hidden=false;parent.append(box);
  }catch{/* Keep the existing starter chapter usable if the content service is unavailable. */}
})();
