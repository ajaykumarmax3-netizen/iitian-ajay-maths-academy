/* Read-only syllabus coverage from the academy's existing chapter catalogue. */
"use strict";
(function(root){
  const COURSES={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics"};
  const TYPES=["mcq","notes","pdf","video","pyq","question"];
  const TARGETS=["mcq","notes","pdf","video"];
  const DEFAULTS=Object.freeze({mcq:100,notes:1,pdf:1,video:1});
  const LIMITS={mcq:1000,notes:50,pdf:50,video:50};
  const LABELS={mcq:"MCQs",notes:"Notes",pdf:"PDFs",video:"Lectures",pyq:"PYQs",question:"Other questions"};
  const key=(course,topic)=>JSON.stringify([course,topic]);
  function counts(){return Object.fromEntries(TYPES.map(k=>[k,{published:0,draft:0}]));}
  function catalogue(chapters){
    const rows=[];
    for(const [course,label] of Object.entries(COURSES)){
      if(!Array.isArray(chapters?.[course]))throw Error("The chapter catalogue is unavailable.");
      for(const item of chapters[course]){
        if(!Array.isArray(item)||typeof item[0]!=="string"||!item[0])throw Error("Invalid catalogue entry.");
        rows.push({course,topic:item[0],courseLabel:label,category:item[1],counts:counts()});
      }
    }
    if(new Set(rows.map(r=>key(r.course,r.topic))).size!==rows.length)throw Error("Duplicate catalogue chapter.");
    return rows;
  }
  function summarize(chapters,questions,materials){
    const rows=catalogue(chapters),byKey=new Map(rows.map(r=>[key(r.course,r.topic),r]));
    const unmatched={mcq:0,materials:0};
    function accumulate(items,isQuestion){
      const seen=new Set();
      if(!Array.isArray(items))throw Error("Unexpected content data.");
      for(const item of items){
        if(!item||typeof item.id!=="string"||seen.has(item.id)||typeof item.published!=="boolean")throw Error("Invalid or duplicate content row. Refresh counts.");
        seen.add(item.id);
        const type=isQuestion?"mcq":item.kind;
        if(!TYPES.includes(type)||(!isQuestion&&type==="mcq"))throw Error("Unknown material type. Review content setup.");
        const row=byKey.get(key(item.course,item.topic));
        if(!row){unmatched[isQuestion?"mcq":"materials"]++;continue;}
        row.counts[type][item.published?"published":"draft"]++;
      }
    }
    accumulate(questions,true);accumulate(materials,false);
    return {rows,unmatched};
  }
  function targets(raw){
    const t={};
    for(const k of TARGETS){
      const val=raw?.[k];
      if(val===null||val===undefined||String(val).trim()===""||!Number.isInteger(Number(val))||Number(val)<0||Number(val)>LIMITS[k])throw Error("Enter whole-number targets within the shown limits.");
      t[k]=Number(val);
    }
    if(!TARGETS.some(k=>t[k]>0))throw Error("Keep at least one target above zero.");
    return t;
  }
  function evaluate(row,t){
    const active=TARGETS.filter(k=>t[k]>0);
    const met=active.every(k=>row.counts[k].published>=t[k]),unstarted=active.every(k=>row.counts[k].published===0);
    const fraction=active.reduce((sum,k)=>sum+Math.min(1,row.counts[k].published/t[k]),0)/active.length;
    const missing=active.filter(k=>row.counts[k].published<t[k]).map(k=>({type:k,count:t[k]-row.counts[k].published}));
    return {...row,fraction,percent:met?100:Math.min(99,Math.floor(fraction*100)),state:met?"ready":unstarted?"pending":"partial",missing};
  }
  function totals(rows){
    const result={ready:0,partial:0,pending:0,chapters:rows.length,fraction:0,publishedMcq:0,publishedMaterials:0,drafts:0,counts:counts()};
    for(const row of rows){
      result[row.state]++;result.fraction+=row.fraction;
      for(const k of TYPES){for(const state of ["published","draft"])result.counts[k][state]+=row.counts[k][state];result.drafts+=row.counts[k].draft;}
      result.publishedMcq+=row.counts.mcq.published;
      result.publishedMaterials+=TYPES.slice(1).reduce((sum,k)=>sum+row.counts[k].published,0);
    }
    result.percent=rows.length?(result.ready===rows.length?100:Math.min(99,Math.floor(100*result.fraction/rows.length))):0;
    return result;
  }
  root.AcademyCoverage=Object.freeze({COURSES,TYPES,TARGETS,DEFAULTS,LIMITS,LABELS,summarize,targets,evaluate,totals});
})(typeof window==="object"?window:globalThis);
