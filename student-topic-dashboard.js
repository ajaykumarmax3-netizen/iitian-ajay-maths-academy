"use strict";
(()=>{
  const A=window.AcademyStudent,E=window.AcademyTopicEngine,api=A?.api,$=id=>document.getElementById(id);
  let token=0;
  async function update({user,course}){
    const card=$("topic-resume-card");if(!card||!api||!E)return;
    const seq=++token,title=$("topic-resume-title"),details=$("topic-resume-details"),link=$("topic-resume-link");
    card.hidden=false;title.textContent="";title.hidden=true;link.hidden=true;details.textContent="Finding your saved topic…";
    try{
      const r=await api.from("student_topic_resume").select("course,topic,section_id,title,position,completed,last_visited_at").eq("user_id",user.id).eq("course",course).order("last_visited_at",{ascending:false}).order("section_id").limit(1).maybeSingle();
      if(seq!==token)return;if(r.error)throw r.error;const row=r.data;
      if(!row){details.textContent="No topic saved yet. Open a chapter with published topic notes to mark a topic complete or save your place.";link.href=course+".html";link.textContent="Browse my course →";link.hidden=false;return;}
      title.textContent=row.topic+" · "+row.position+". "+row.title;title.hidden=false;
      details.textContent=row.completed?"Last saved topic completed. Open the chapter to continue or review its topics.":"Resume the topic you last saved in this course.";
      link.href=E.chapterHref(row.course,row.topic,row.completed?"topic-progress":"section-"+row.section_id);link.textContent=row.completed?"Continue chapter →":"Resume topic →";link.hidden=false;
    }catch(e){if(seq!==token)return;details.textContent=E.missing(e)?"Topic progress setup is pending. Your regular chapter dashboard is unchanged.":"Saved topic could not load. You can still use your regular chapter dashboard.";}
  }
  window.AcademyTopicDashboard={update};
})();
