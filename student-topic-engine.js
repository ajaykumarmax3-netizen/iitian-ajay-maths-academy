"use strict";
(()=>{
  const summarize=(sections,rows)=>{
    const ordered=[...sections].sort((a,b)=>a.position-b.position||String(a.id).localeCompare(String(b.id)));
    const valid=new Set(ordered.map(s=>s.id)),saved=new Map(rows.filter(r=>valid.has(r.section_id)).map(r=>[r.section_id,r]));
    const completed=ordered.filter(s=>saved.get(s.id)?.completed===true).length;
    const latest=[...saved.values()].sort((a,b)=>Date.parse(b.last_visited_at)-Date.parse(a.last_visited_at)||String(a.section_id).localeCompare(String(b.section_id)))[0];
    const pending=s=>saved.get(s.id)?.completed!==true;
    let resume=ordered.find(pending)||ordered[0]||null;
    if(latest){const i=ordered.findIndex(s=>s.id===latest.section_id);if(i>=0)resume=pending(ordered[i])?ordered[i]:[...ordered.slice(i+1),...ordered.slice(0,i)].find(pending)||ordered[i];}
    return {saved,completed,total:ordered.length,percent:ordered.length?Math.round(100*completed/ordered.length):0,latest,resume};
  };
  const chapterHref=(course,topic,anchor="topic-progress")=>"article.html?level="+encodeURIComponent(course)+"&topic="+encodeURIComponent(topic)+"#"+anchor;
  const missing=e=>["42P01","42703","PGRST204","PGRST205"].includes(e?.code);
  window.AcademyTopicEngine={summarize,chapterHref,missing};
})();
