/* Public metadata lookup: independent anonymous client, no student session. */
"use strict";
(()=>{
  const base="https://fjfxfuduzgexfjfivfvx.supabase.co", key="sb_publishable_AjeqVvIMpXGiSK7DzQXHrA_FuzlceD5";
  const PAGE=250,MAX=1000;
  async function read(table,select,sort){
    const results=[];
    for(let offset=0;offset<=MAX;offset+=PAGE){
      const size=Math.min(PAGE,MAX+1-offset);
      const u=new URL(base+"/rest/v1/"+table);
      u.searchParams.set("select",select);u.searchParams.set("published","eq.true");u.searchParams.set("order",sort);u.searchParams.set("offset",String(offset));u.searchParams.set("limit",String(size));
      const timeout=new AbortController(),timer=setTimeout(()=>timeout.abort(),10000);
      let rows;
      try{
        const response=await fetch(u.href,{headers:{apikey:key,Accept:"application/json"},credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",signal:timeout.signal});
        if(!response.ok)throw Error("Public content unavailable");rows=await response.json();
      }finally{clearTimeout(timer);}
      if(!Array.isArray(rows))throw Error("Invalid public metadata");
      results.push(...rows.filter(r=>r&&r.published===true));
      if(rows.length<size||results.length>MAX)break;
    }
    return {rows:results.slice(0,MAX),limited:results.length>MAX};
  }
  async function load(){
    const [materials,announcements]=await Promise.allSettled([
      read("academy_materials","id,course,topic,kind,title,published","created_at.desc,id.desc"),
      read("academy_announcements","id,title,audience,published","created_at.desc,id.desc")
    ]);
    return {materials:materials.status==="fulfilled"?materials.value.rows:[],announcements:announcements.status==="fulfilled"?announcements.value.rows:[],failed:materials.status==="rejected"||announcements.status==="rejected",bothFailed:materials.status==="rejected"&&announcements.status==="rejected",limited:(materials.value?.limited||announcements.value?.limited)||false};
  }
  window.AcademySearchPublic=Object.freeze({load});
})();
