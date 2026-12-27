/* Read-only calculations for the student's personal performance report. */
"use strict";
(function(root){
  const R=root.AcademyReviewEngine,G=root.AcademyAchievementEngine;
  const courses=["class11","class12","jee"],periods=["7","30","90","all"];
  const labels={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics"};
  const validDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+"T00:00:00Z"))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;
  const day=t=>typeof t==="string"&&Number.isFinite(Date.parse(t))?R.today(new Date(t)):null;
  function type(r){
    const d=typeof r.topic==="string"&&r.topic.startsWith("DPP · ")?r.topic.slice(6):null;
    if(r.attempt_mode==="practice"&&validDate(d)&&d<=r.day)return "dpp";
    if(r.attempt_mode==="test"&&["Full syllabus mock","Available-chapter mock"].includes(r.topic))return "mock";
    if(r.attempt_mode==="practice")return "practice";
    if(r.attempt_mode==="test")return "test";
    return "other";
  }
  const typeLabels={practice:"Chapter / mixed practice",test:"Timed tests (excluding mocks)",mock:"Mock tests",dpp:"Daily practice problems",other:"Older / unspecified"};
  function total(rows){
    const correct=rows.reduce((n,r)=>n+r.score,0),questions=rows.reduce((n,r)=>n+r.total,0);
    return{sessions:rows.length,correct,questions,accuracy:questions?Math.round(100*correct/questions):null};
  }
  function cleanAttempts(rows,owner,today){
    const seen=new Set,out=[];
    for(const r of rows){
      if(!r||r.user_id!==owner||typeof r.id!=="string"||seen.has(r.id)||!courses.includes(r.course)||!Number.isInteger(r.score)||!Number.isInteger(r.total)||r.total<1||r.total>100||r.score<0||r.score>r.total)continue;
      const d=day(r.created_at);if(!d||d>today)continue;
      seen.add(r.id);const safe={...r,day:d};safe.type=type(safe);out.push(safe);
    }
    return out.sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||a.id.localeCompare(b.id));
  }
  function compute({owner,course,period="30",attempts=[],lessons=[],flashcards=[],chapters={},deck=[],today=R.today()}){
    if(!owner||!courses.includes(course)||!periods.includes(period)||!validDate(today))throw Error("Invalid report scope.");
    const start=period==="all"?null:R.plusDays(today,1-Number(period));
    const all=cleanAttempts(attempts,owner,today),filtered=all.filter(r=>r.course===course&&(!start||r.day>=start));
    const names=(chapters[course]||[]).map(c=>c[0]),nameSet=new Set(names);
    const completed=new Set();
    for(const l of lessons){const d=day(l?.completed_at);if(l?.user_id===owner&&l.course===course&&nameSet.has(l.topic)&&d&&d<=today)completed.add(l.topic);}
    const chapterRows=names.map(topic=>{
      const s=total(filtered.filter(r=>r.topic===topic&&(r.type==="practice"||r.type==="test"||r.type==="other")));
      const enough=s.sessions>=2&&s.questions>=10;
      const category=!s.sessions?"No saved practice":!enough?"More practice needed":s.correct*5>=s.questions*4?"Strong":s.correct*5<s.questions*3?"Focus next":"Keep practising";
      return{topic,completed:completed.has(topic),...s,category};
    });
    const groups=["practice","test","mock","dpp","other"].map(key=>({key,label:typeLabels[key],...total(filtered.filter(r=>r.type===key))}));
    const achievements=G.compute({attempts,lessons,flashcards,chapters,deck,owner,today});
    const strong=chapterRows.filter(c=>c.category==="Strong").sort((a,b)=>b.accuracy-a.accuracy||b.questions-a.questions);
    const focus=chapterRows.filter(c=>c.category==="Focus next").sort((a,b)=>a.accuracy-b.accuracy||b.questions-a.questions);
    const additional=chapterRows.filter(c=>c.category==="More practice needed"||c.category==="Keep practising"||c.category==="No saved practice");
    const rec=[];
    if(focus.length)rec.push("Revise "+focus.slice(0,3).map(x=>x.topic).join(", ")+". Work through the concepts, then attempt another chapter practice session.");
    if(!focus.length&&additional.length)rec.push("Build more practice evidence in "+additional.slice(0,3).map(x=>x.topic).join(", ")+". Aim for at least two sessions and ten questions per chapter.");
    if(strong.length)rec.push("Maintain regular revision of "+strong.slice(0,3).map(x=>x.topic).join(", ")+". Try mixed or more challenging practice after reviewing mistakes.");
    if(completed.size<names.length){const next=names.find(n=>!completed.has(n));if(next)rec.push("Continue chapter completion with "+next+". Mark a chapter complete only after studying it.");}
    if(groups.find(x=>x.key==="dpp").sessions===0)rec.push("Try a Daily Practice Problems session to build a regular practice habit.");
    if(!groups.find(x=>x.key==="mock").sessions)rec.push("When prepared, attempt a mathematics mock test and review the solutions.");
    if(!rec.length)rec.push("Review the solutions from your recent saved sessions and continue studying at a comfortable pace.");
    const best=filtered.reduce((a,b)=>!a||b.score*a.total>a.score*b.total?b:a,null);
    return{course,courseLabel:labels[course],period,start,today,total:total(filtered),groups,
      completed:completed.size,chapters:chapterRows,chapterCount:names.length,best,
      strong,focus,recommendations:rec,achievements:{xp:achievements.xp,level:achievements.level.name,levelNumber:achievements.level.number,streak:achievements.streak,earned:achievements.badges.filter(b=>b.earned).length,badgeTotal:achievements.badges.length,flashcards:achievements.flashcards,badges:achievements.badges.filter(b=>b.earned).map(b=>b.name)},
      recent:filtered.slice(0,10),dppDays:new Set(filtered.filter(r=>r.type==="dpp").map(r=>r.topic.slice(6))).size};
  }
  root.AcademyReportEngine=Object.freeze({compute,cleanAttempts,total,type,typeLabels,labels,periods});
})(typeof window==="object"?window:globalThis);
