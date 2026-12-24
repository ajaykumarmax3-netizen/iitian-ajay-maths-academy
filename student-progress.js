"use strict";
(() => {
  const A=window.AcademyStudent,api=A?.api;
  const make=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
  const status=(el,txt)=>{el.textContent=txt;};
  const start=async()=>{
    if(!api)return;
    let user;
    try{user=await A.verifiedUser()}catch{return}
    const lesson=document.querySelector("#lesson-content");
    if(lesson && window.ACADEMY_CHAPTERS){
      const q=new URLSearchParams(location.search),course=q.get("level"),topic=q.get("topic");
      if(!window.ACADEMY_CHAPTERS[course]?.some(x=>x[0]===topic))return;
      const box=make("section","","lesson-box");box.append(make("h2","Save your progress"));
      if(!user){const a=make("a","Sign in to track progress →","btn navy");a.href="login.html";box.append(make("p","Mark this chapter complete in your personal dashboard."),a);lesson.append(box);return;}
      const info=make("p","Checking completion…");info.setAttribute("aria-live","polite");
      const btn=make("button","Mark chapter complete","btn navy");btn.type="button";btn.disabled=true;
      box.append(info,btn);lesson.append(box);
      try{
        const r=await api.from("student_lessons").select("topic").eq("user_id",user.id).eq("course",course).eq("topic",topic).maybeSingle();
        if(r.error)throw r.error;
        let completed=!!r.data;
        const render=()=>{btn.textContent=completed?"Undo completion":"Mark chapter complete";status(info,completed?"Completed — saved to your dashboard.":"Mark this chapter once you have studied it.");btn.disabled=false};
        render();
        api.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT"){btn.disabled=true;status(info,"Sign in again to save progress.")}});
        btn.onclick=async()=>{btn.disabled=true;try{
          let res;
          if(completed)res=await api.from("student_lessons").delete().eq("user_id",user.id).eq("course",course).eq("topic",topic);
          else res=await api.from("student_lessons").upsert({user_id:user.id,course,topic,completed_at:new Date().toISOString()},{onConflict:"user_id,course,topic"});
          if(res.error)throw res.error;completed=!completed;render()
        }catch(e){status(info,"Could not update progress. Try again.");btn.disabled=false}};
      }catch(e){status(info,"Progress database unavailable. Please try later.")}
    }
  };
  window.addEventListener("academy:quiz-complete",async e=>{
    const {course,score,total}=e.detail||{};
    if(!Object.hasOwn(A?.courseNames||{},course)||!Number.isInteger(score)||!Number.isInteger(total)||total<=0||score<0||score>total)return;
    const panel=document.querySelector("#quiz-body");if(!panel)return;
    const box=make("div","Save your result to your dashboard.","feedback");
    panel.append(box);box.setAttribute("aria-live","polite");
    if(!api){status(box,"Student service unavailable. Your result is still visible above.");return;}
    try{
      const user=await A.verifiedUser();
      if(!user){const a=make("a","Sign in for future saved practice results →","text-link");a.href="login.html";box.replaceChildren(a);return;}
      status(box,"Saving your practice result…");
      const r=await api.from("student_quiz_attempts").insert({user_id:user.id,course,score,total});
      if(r.error)throw r.error;
      status(box,"Practice result saved to your dashboard.");
    }catch{status(box,"Could not save this practice result. Your score is still shown above.")}
  });
  start();
})();
