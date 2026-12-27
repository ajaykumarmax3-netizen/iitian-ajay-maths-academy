"use strict";
(()=> {
  const missing=e=>["42P01","42703","PGRST204","PGRST205"].includes(e?.code)||/section_id|item_order|academy_chapter_sections/i.test(e?.message||"")&&/not exist|schema cache|could not find/i.test(e?.message||"");
  const order=n=>{n=Number(n);if(!Number.isInteger(n)||n<1||n>9999)throw Error("Enter a whole number from 1 to 9999.");return n;};
  const groups=(sections,items)=>{
    const by=new Map(sections.map(s=>[s.id,{...s,items:[]}]));
    const other=[];
    for(const item of items)(by.get(item.section_id)?.items||other).push(item);
    const sorted=[...by.values()].filter(g=>g.items.length).sort((a,b)=>a.position-b.position||String(a.id).localeCompare(String(b.id)));
    for(const g of sorted)g.items.sort((a,b)=>(a.item_order||10)-(b.item_order||10)||String(a.created_at||"").localeCompare(String(b.created_at||""))||String(a.id||"").localeCompare(String(b.id||"")));
    return {sections:sorted,other};
  };
  window.AcademyStructure={missing,order,groups,fields:"id,course,topic,title,position"};
})();
