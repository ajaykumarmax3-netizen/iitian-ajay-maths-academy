"use strict";
(() => {
  const A=window.AcademyStudent,api=A?.api,chapters=window.ACADEMY_CHAPTERS;
  const $=s=>document.querySelector(s);
  const make=(tag,t,cls)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(cls)e.className=cls;return e};
  const status=$("#dashboard-status");
  let user,profile,lessons=[],attempts=[];
  const msg=(text,kind="info")=>{status.textContent=text;status.dataset.kind=kind;status.hidden=!text};
  const fmtDate=s=>s?new Intl.DateTimeFormat("en-IN",{dateStyle:"medium"}).format(new Date(s)):"";
  const update=()=>{
    const course=profile.course,list=chapters[course],valid=new Set(list.map(x=>x[0]));
    const currentLessons=lessons.filter(x=>x.course===course && valid.has(x.topic)),done=new Set(currentLessons.map(x=>x.topic));
    const currentAttempts=attempts.filter(x=>x.course===course);
    const percent=Math.round(done.size/list.length*100);
    $("#student-name").textContent=profile.display_name;
    $("#student-initial").textContent=profile.display_name.slice(0,1).toUpperCase();
    $("#student-course").textContent=A.courseNames[course];
    $("#completed-count").textContent=done.size+" / "+list.length;
    $("#quiz-count").textContent=String(currentAttempts.length);
    $("#score-count").textContent=currentAttempts.length?Math.round(currentAttempts.reduce((s,x)=>s+x.score/x.total*100,0)/currentAttempts.length)+"%":"—";
    $("#progress-percent").textContent=percent+"%";
    $("#progress-fill").style.width=percent+"%";
    $("#progress-aria").setAttribute("aria-valuenow",String(percent));
    $("#course-link").href=course+".html";
    $("#quiz-link").href="practice.html?level="+course;
    $("#profile-name").value=profile.display_name;
    $("#profile-course").value=course;
    $("#profile-email").textContent=user.email||"";
    const next=list.find(x=>!done.has(x[0]));
    $("#next-title").textContent=next?next[0]:"All starter chapters complete!";
    $("#next-description").textContent=next?next[3]:"Review your completed chapters or try another practice quiz.";
    $("#next-link").href=next?("article.html?level="+encodeURIComponent(course)+"&topic="+encodeURIComponent(next[0])):course+".html";
    $("#next-link").textContent=next?"Study chapter →":"Review course →";
    window.AcademyTopicDashboard?.update({user,course});
    const lessonList=$("#recent-lessons");lessonList.replaceChildren();
    if(!currentLessons.length)lessonList.append(make("p","No chapters marked complete yet. Start with the recommended chapter.","empty-state"));
    currentLessons.slice(0,6).forEach(x=>{const r=make("div",null,"activity-row");const t=make("a",x.topic);t.href="article.html?level="+encodeURIComponent(x.course)+"&topic="+encodeURIComponent(x.topic);r.append(t,make("span",fmtDate(x.completed_at)));lessonList.append(r)});
    const attemptList=$("#recent-quizzes");attemptList.replaceChildren();
    if(!currentAttempts.length)attemptList.append(make("p","No saved practice results yet.","empty-state"));
    currentAttempts.slice(0,6).forEach(x=>{const row=make("div",null,"activity-row");row.append(make("span",(x.attempt_mode==="test"?"Test":"Practice")+" · "+(x.topic||"Mixed chapters")+" · "+fmtDate(x.created_at)),make("strong",x.score+" / "+x.total));attemptList.append(row)});
  };
  const load=async()=>{
    const result=await api.from("student_profiles").select("display_name, course").eq("user_id",user.id).maybeSingle();
    if(result.error)throw result.error;
    profile=result.data;
    if(!profile){const created=await api.from("student_profiles").upsert({user_id:user.id,display_name:A.nameOf(user),course:A.courseOf(user)},{onConflict:"user_id"}).select("display_name, course").single();if(created.error)throw created.error;profile=created.data;}
    const [l,initialAttempts]=await Promise.all([api.from("student_lessons").select("course,topic,completed_at").eq("user_id",user.id).order("completed_at",{ascending:false}),api.from("student_quiz_attempts").select("course,score,total,created_at,topic,attempt_mode,duration_seconds").eq("user_id",user.id).order("created_at",{ascending:false})]);
    let a=initialAttempts;if(["42703","PGRST204"].includes(a.error?.code))a=await api.from("student_quiz_attempts").select("course,score,total,created_at").eq("user_id",user.id).order("created_at",{ascending:false});
    if(l.error)throw l.error;if(a.error)throw a.error;
    lessons=l.data||[];attempts=a.data||[];update();
    $("#dashboard-loading").hidden=true;$("#student-dashboard").hidden=false;msg("");
  };
  $("#logout-btn").addEventListener("click",async()=>{const {error}=await api.auth.signOut();if(error){msg("Could not sign out. Try again.","error");return;}location.replace("login.html")});
  $("#profile-form").addEventListener("submit",async e=>{e.preventDefault();const save=$("#profile-save");save.disabled=true;try{
    const display_name=$("#profile-name").value.trim(),course=$("#profile-course").value;
    if(!display_name||display_name.length>60||!Object.hasOwn(A.courseNames,course))throw Error("Enter a valid display name and course.");
    const r=await api.from("student_profiles").update({display_name,course}).eq("user_id",user.id).select("display_name,course").single();
    if(r.error)throw r.error;profile=r.data;update();msg("Your profile is saved.","success");
  }catch(e){msg("Could not save your profile. "+String(e.message||""),"error")}finally{save.disabled=false}});
  if(!api||!chapters){$("#dashboard-loading").textContent="Student service could not load. Refresh the page to try again.";return;}
  api.auth.onAuthStateChange(event=>{if(event==="SIGNED_OUT")location.replace("login.html")});
  (async()=>{try{user=await A.verifiedUser();if(!user){location.replace("login.html");return;}await load();}catch(e){$("#dashboard-loading").textContent="The student service is not ready or could not load. Please try later.";msg("Dashboard unavailable: "+String(e.message||"Unknown error"),"error")}})();
})();

