"use strict";
(() => {
  const A=window.AcademyStudent,api=A?.api;
  const BOOK="student_question_bookmarks",REVIEW="student_question_review",MAX=1000,BATCH=200;
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const unique=ids=>[...new Set(ids.filter(id=>typeof id==="string"&&uuid.test(id)))];
  async function verify(owner){if(!api||!owner||(await A.verifiedUser())?.id!==owner)throw Error("Sign in with the same account to save revision questions.");}
  function data(r){if(r.error)throw r.error;return r.data||[];}
  async function bookmarks(owner,ids){
    await verify(owner);const q=unique(ids);
    if(!q.length)return new Set();
    const r=await api.from(BOOK).select("question_id").eq("user_id",owner).in("question_id",q);
    const found=new Set(data(r).map(x=>x.question_id));await verify(owner);return found;
  }
  async function set(table,owner,id,enabled){
    if(!uuid.test(id))throw Error("Invalid question.");
    await verify(owner);
    const q=enabled?api.from(table).upsert({user_id:owner,question_id:id},{onConflict:"user_id,question_id",ignoreDuplicates:true}):api.from(table).delete().eq("user_id",owner).eq("question_id",id);
    data(await q);await verify(owner);
  }
  async function missed(owner,ids){
    const q=unique(ids);if(!q.length)return 0;
    await verify(owner);
    // Do not duplicate review records; do not store selected answers or question text.
    data(await api.from(REVIEW).upsert(q.map(question_id=>({user_id:owner,question_id})),{onConflict:"user_id,question_id",ignoreDuplicates:true}));
    await verify(owner);return q.length;
  }
  async function records(table,owner,current){
    const out=[];
    for(let offset=0;offset<=MAX;offset+=BATCH){
      if(!current())throw Error("Request superseded.");
      const size=Math.min(BATCH,MAX+1-offset);
      const r=data(await api.from(table).select("question_id,created_at").eq("user_id",owner).order("created_at",{ascending:false}).order("question_id").range(offset,offset+size-1));
      out.push(...r);if(r.length<size||out.length>MAX)break;
    }
    return {rows:out.slice(0,MAX),limited:out.length>MAX};
  }
  async function list(owner,current=()=>true){
    await verify(owner);
    const [b,r]=await Promise.all([records(BOOK,owner,current),records(REVIEW,owner,current)]);
    const merged=new Map();
    for(const [name,items] of [["bookmarked",b.rows],["review",r.rows]])for(const item of items){
      const entry=merged.get(item.question_id)||{bookmarked:false,review:false,saved_at:""};
      entry[name]=true;entry.saved_at=[entry.saved_at,item.created_at].sort().pop();merged.set(item.question_id,entry);
    }
    const ids=unique([...merged.keys()]),questions=[];
    for(let i=0;i<ids.length;i+=100){
      if(!current())throw Error("Request superseded.");
      const q=data(await api.from("academy_questions").select("id,course,topic,prompt,options,correct_index,explanation").eq("published",true).in("id",ids.slice(i,i+100)));
      questions.push(...q.filter(x=>merged.has(x.id)));
    }
    await verify(owner);
    const items=questions.filter(x=>Array.isArray(x.options)&&x.options.length===4&&Number.isInteger(x.correct_index)&&x.correct_index>=0&&x.correct_index<4).map(x=>({...x,...merged.get(x.id)})).sort((a,b)=>b.saved_at.localeCompare(a.saved_at)||a.id.localeCompare(b.id));
    return {items,limited:b.limited||r.limited,hidden:merged.size-items.length};
  }
  const unavailable=e=>["42P01","PGRST205","PGRST204","42501"].includes(e?.code);
  window.AcademyRevision=Object.freeze({bookmarks,setBookmark:(owner,id,v)=>set(BOOK,owner,id,v),setReview:(owner,id,v)=>set(REVIEW,owner,id,v),missed,list,unavailable});
})();
