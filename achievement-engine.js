/* Private, motivational achievements derived from existing saved learning records. */
"use strict";
(function(root){
  const E=root.AcademyReviewEngine;
  const courses=["class11","class12","jee"];
  const levels=[{xp:0,name:"Starter"},{xp:100,name:"Explorer"},{xp:250,name:"Concept Builder"},{xp:500,name:"Maths Achiever"},{xp:1000,name:"Maths Champion"},{xp:2500,name:"Maths Mentor"}];
  const number=new Intl.NumberFormat("en-IN");
  const validDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+"T00:00:00Z"))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s;
  const validTime=s=>typeof s==="string"&&Number.isFinite(Date.parse(s));
  const chapterKey=(c,t)=>c+"|"+t;
  const dppDay=r=>r.attempt_mode==="practice"&&typeof r.topic==="string"&&r.topic.startsWith("DPP · ")&&validDate(r.topic.slice(6))&&r.topic.slice(6)<=r.day?r.topic.slice(6):null;
  const mock=r=>r.attempt_mode==="test"&&["Full syllabus mock","Available-chapter mock"].includes(r.topic);
  function streaks(days,date){
    const list=[...new Set(days)].filter(d=>validDate(d)&&d<=date).sort();let best=0,run=0,prev=null;
    for(const d of list){run=prev&&E.plusDays(prev,1)===d?run+1:1;best=Math.max(best,run);prev=d;}
    return {current:prev&&(prev===date||prev===E.plusDays(date,-1))?run:0,best};
  }
  function monday(date){const weekday=new Date(date+"T00:00:00Z").getUTCDay();return E.plusDays(date,-((weekday+6)%7));}
  function level(xp){
    const i=levels.findLastIndex(l=>xp>=l.xp),current=levels[i],next=levels[i+1]||null;
    return {number:i+1,name:current.name,next:next?.name||null,nextXP:next?.xp||null,pct:next?Math.floor(100*(xp-current.xp)/(next.xp-current.xp)):100,remaining:next?next.xp-xp:0};
  }
  function compute({attempts=[],lessons=[],flashcards=[],chapters={},deck=[],owner,today=E.today()}){
    if(!owner||!validDate(today))throw Error("Verified account and date are required.");
    const catalog=courses.flatMap(c=>(chapters[c]||[]).map(ch=>({course:c,topic:ch[0],key:chapterKey(c,ch[0])})));
    const keys=new Set(catalog.map(c=>c.key)),activeDays=new Set(),completed=new Map(),knownCardIds=new Set(deck.map(c=>c.id)),reviewed=E.progressMap(flashcards,knownCardIds,owner);
    const rows=[],seen=new Set();
    for(const r of attempts){
      if(!r||r.user_id!==owner||typeof r.id!=="string"||seen.has(r.id)||!courses.includes(r.course)||!Number.isInteger(r.score)||!Number.isInteger(r.total)||r.total<1||r.total>100||r.score<0||r.score>r.total||!validTime(r.created_at))continue;
      const day=E.today(new Date(r.created_at));if(day>today)continue;
      seen.add(r.id);rows.push({...r,day});activeDays.add(day);
    }
    for(const r of lessons){
      if(!r||r.user_id!==owner||!validTime(r.completed_at))continue;
      const key=chapterKey(r.course,r.topic),day=E.today(new Date(r.completed_at));
      if(!keys.has(key)||day>today)continue;
      completed.set(key,day);activeDays.add(day);
    }
    for(const [id,p] of reviewed)if(p.last_reviewed_on>today)reviewed.delete(id);
    const regularByDay=new Map(),daily=new Set(),dppSavedDays=new Set();
    let practice=0,tests=0,mocks=0,correct=0,total=0;
    const byChapter=new Map();
    for(const r of rows){
      const day=dppDay(r);
      if(day){daily.add(day);dppSavedDays.add(r.day);}
      else regularByDay.set(r.day,(regularByDay.get(r.day)||0)+1);
      if(r.attempt_mode==="practice"&&!day)practice++;
      if(r.attempt_mode==="test")tests++;
      if(mock(r))mocks++;
      correct+=r.score;total+=r.total;
      const key=chapterKey(r.course,r.topic);if(keys.has(key)&&!day){
        const a=byChapter.get(key)||{sessions:0,correct:0,total:0};a.sessions++;a.correct+=r.score;a.total+=r.total;byChapter.set(key,a);
      }
    }
    const mastery=catalog.map(c=>{
      const s=byChapter.get(c.key)||{sessions:0,correct:0,total:0},accuracy=s.total?Math.round(100*s.correct/s.total):null;
      const strong=s.sessions>=2&&s.total>=10&&s.correct*5>=s.total*4;
      const status=strong?"Strong":s.sessions>=2&&s.total>=10&&s.correct*5<s.total*3?"Focus next":s.sessions?"Building":completed.has(c.key)?"Lesson complete":"Not started";
      return {...c,...s,accuracy,strong,completed:completed.has(c.key),status};
    });
    const strong=mastery.filter(c=>c.strong).length,streak=streaks(activeDays,today);
    const parts=[
      {name:"Completed chapters",value:completed.size,points:completed.size*30,rule:"30 XP per distinct course chapter currently complete"},
      {name:"Saved sessions",value:rows.length,points:[...regularByDay.values()].reduce((n,v)=>n+Math.min(v,3)*10,0),rule:"10 XP each non-DPP session, up to three per IST day"},
      {name:"Daily practice",value:daily.size,points:daily.size*15,rule:"15 XP per distinct DPP date across all courses"},
      {name:"Flashcards reviewed",value:reviewed.size,points:reviewed.size*2,rule:"2 XP per distinct reviewed starter card"}
    ];
    const xp=parts.reduce((n,p)=>n+p.points,0),start=monday(today),end=E.plusDays(start,6);
    const week=Array.from({length:7},(_,i)=>{const date=E.plusDays(start,i);return{date,done:activeDays.has(date),future:date>today,today:date===today};});
    const weekDays=week.filter(x=>x.done).length,weekSessions=rows.filter(r=>r.day>=start&&r.day<=today).length,weekDpp=[...dppSavedDays].filter(d=>d>=start&&d<=today).length;
    const goals=[{name:"Study days",value:weekDays,target:5,href:"practice.html"},{name:"Saved practice / tests / DPP sessions",value:weekSessions,target:5,href:"practice.html"},{name:"Days with a saved DPP",value:weekDpp,target:3,href:"daily-practice.html"}];
    const raw=[
      ["First step","✓","Complete your first chapter",completed.size,1,"resources.html"],
      ["Practice starter","✎","Save 1 practice session",practice,1,"practice.html"],
      ["Practice builder","∑","Save 10 practice sessions",practice,10,"practice.html"],
      ["Test ready","T","Save 1 timed test",tests,1,"practice.html"],
      ["Mock challenger","M","Save 3 mock tests",mocks,3,"mock-test.html"],
      ["Consistency","3","Reach a 3-day study streak",streak.best,3,"daily-practice.html"],
      ["Steady learner","7","Reach a 7-day study streak",streak.best,7,"daily-practice.html"],
      ["Daily practice star","D","Save DPPs for 5 distinct dates",daily.size,5,"daily-practice.html"],
      ["Flashcard explorer","F","Review 10 distinct flashcards",reviewed.size,10,"flashcards.html"],
      ["Formula reviser","π","Review 40 distinct flashcards",reviewed.size,40,"flashcards.html"],
      ["Concept builder","∫","Meet the Strong practice threshold in 3 chapters",strong,3,"student-performance.html"],
      ["Maths milestone","★","Reach 500 XP",xp,500,"practice.html"]
    ];
    const badges=raw.map(([name,symbol,description,value,target,href])=>({name,symbol,description,value,target,href,earned:value>=target}));
    return {xp,level:level(xp),parts,streak,mastery,strong,week,start,end,goals,badges,completed:completed.size,sessions:rows.length,daily:daily.size,flashcards:reviewed.size,accuracy:total?Math.round(100*correct/total):null};
  }
  root.AcademyAchievementEngine=Object.freeze({compute,streaks,monday,level,levels,number});
})(typeof window==="object"?window:globalThis);
