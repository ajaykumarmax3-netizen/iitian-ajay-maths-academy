"use strict";
(()=>{
  const chapters=window.ACADEMY_CHAPTERS,$=id=>document.getElementById(id);
  const courses={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics"};
  const KEY="academy-guided-tour-v1",STEP_COUNT=8;
  const names=["Choose your course","Explore chapters","Practice & tests","Study planner","Revision & maths tools","Account & progress","Doubts & feedback","Install & continue"];
  if(!chapters||!Object.keys(courses).every(c=>Array.isArray(chapters[c])&&chapters[c].length))return;
  const hasCourse=c=>typeof c==="string"&&Object.hasOwn(courses,c);
  const hasTopic=(c,t)=>hasCourse(c)&&chapters[c].some(x=>x[0]===t);
  const validMode=m=>["intro","active","skipped","complete"].includes(m);
  const initial=()=>({course:"class11",topic:chapters.class11[0][0],step:0,mode:"intro"});
  let state=initial(),storageOK=true;
  try{
    const raw=sessionStorage.getItem(KEY);
    if(raw){
      const s=JSON.parse(raw);
      if(s&&hasCourse(s.course)&&hasTopic(s.course,s.topic)&&Number.isInteger(s.step)&&s.step>=0&&s.step<STEP_COUNT&&validMode(s.mode)){
        state={course:s.course,topic:s.topic,step:s.step,mode:s.mode};if(state.mode==="complete")state.step=STEP_COUNT-1;
      }
    }
  }catch{storageOK=false;}
  function save(){
    if(storageOK)try{sessionStorage.setItem(KEY,JSON.stringify({course:state.course,topic:state.topic,step:state.step,mode:state.mode}));}catch{storageOK=false;}
    if(!storageOK)$("tour-session-note").textContent="Browser session storage is unavailable. You can still use the tour; choices may reset when you leave or reload. Nothing is saved to your student account.";
  }
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n;};
  function opt(v,label){const n=el("option",label);n.value=v;return n;}
  const topicURL=page=>page+"?level="+encodeURIComponent(state.course)+"&topic="+encodeURIComponent(state.topic);
  const link=(label,href,description)=>({label,href,description});
  function content(){
    const course=courses[state.course],topic=state.topic,courseURL=state.course+".html";
    return [
      {title:"Choose the right learning pathway",description:"Start with a course that matches what you want to study. Your selection here is a guide preference, not a change to your saved student profile.",bullets:["Class 11 builds mathematical foundations.","Class 12 focuses on senior-secondary mathematics.","JEE brings together exam-focused topics and practice."],links:[link("Browse "+course,courseURL,"Open the current course outline.")],note:"You can change the course and first chapter using the selections above."},
      {title:"Explore "+topic,description:"Start with a chapter's concept summary and worked example. When teaching materials are published, you can find notes, PDFs and video lectures on its study page.",bullets:["Read the chapter summary and example.","Open notes or videos that are available.","Use academy search to find formulas or other topics."],links:[link("Open "+topic,topicURL("article.html"),"Open the selected chapter."),link("Search academy","search.html","Find chapters, formulas, resource titles and study tools."),link("Chapter library","resources.html","Browse every listed chapter.")],note:"The amount of published content differs by chapter. New notes and lectures will appear as the teacher adds them."},
      {title:"Try practice and timed tests",description:"Practise questions from your selected chapter at your own pace. You can also switch to timed test mode when you are ready.",bullets:["Choose Practice to reveal solutions after answers.","Choose Online test to work against the timer and review after submission.","Select the number of questions from those available."],links:[link("Practice "+topic,topicURL("practice.html"),"The course and chapter are preselected."),link("Daily Practice Problems","daily-practice.html","Choose your course and try the daily question set."),link("Full syllabus mock tests","mock-test.html","Choose your course and attempt a timed mock from available questions.")],note:"Account-free practice is available. Sign in before starting if you want eligible results saved to your personal dashboard. Question availability depends on the bank."},
      {title:"Make a study routine",description:"Use the study planner to break your preparation into manageable daily tasks.",bullets:["Choose your course, target exam date and study time.","Review the generated plan and adjust it to your needs.","Signed-in students can save supported plans and check off their tasks."],links:[link("Open study planner","study-planner.html","Create a plan using the course and target date you choose on that page."),link("Daily Practice Problems","daily-practice.html","Make a daily practice habit.")],note:"Guest plans are temporary. The guide itself does not create or change your study plan."},
      {title:"Revise and understand visually",description:"Choose the tools that suit the chapter you are learning.",bullets:["Recall important formulas and use flashcards for revision.","Use the interactive graph lab or scientific calculator to explore concepts.","Try supported calculations in the mathematics assistant; verify results as you learn."],links:[link("Interactive concept notes","concept-notes.html","Review chapter concepts, examples and self-checks."),link("Formula library","offline-formulas.html","Browse selected mathematical formulas."),link("Flashcards","flashcards.html","Reveal answers and rate how well you remember."),link("Mathematics lab","math-lab.html","Explore interactive graphs and transformations."),link("Scientific & matrix calculator","calculator.html","Try numerical and matrix calculations."),link("Mathematics assistant","math-assistant.html","Work through supported mathematical operations.")],note:"These are learning aids, not a substitute for mathematical reasoning. Selected public tools work offline after the app is prepared."},
      {title:"Create an account or sign in",description:"An account is optional for browsing and basic practice. Sign in to use personal learning features.",bullets:["Use Student login to see the registration options currently available. If approval is required, contact the academy.","If you are under 18, ask a parent or guardian for any required approval before entering details. Follow the email verification instructions if registering.","Choose your course in My profile, then use the dashboard to track your own learning."],links:[link("Student login / registration","login.html","Use the existing sign-in and registration process."),link("Student dashboard","dashboard.html","Save and review your own course progress."),link("Performance analysis","student-performance.html","Review saved practice and test results."),link("Achievements & report","student-achievements.html","See learning milestones; use Performance report from the dashboard."),link("Bookmarks & revision","student-revision.html","Return to saved or incorrect questions."),link("Performance report","student-report.html","View and save a personal PDF report.")],note:"Account features need a verified account and internet. Never share your password or verification codes with anyone. Read the privacy notice before registering."},
      {title:"Get help when you are stuck",description:"Ask a mathematics question and let the teacher know if a question or page needs improvement.",bullets:["Sign in to submit a private mathematics doubt.","Check My doubts for the teacher's reply when available.","Use feedback or question-error reporting to tell the academy what needs correction."],links:[link("Ask a mathematics doubt","student-doubts.html","Sign in to submit and review your own doubts."),link("Feedback & question reports","feedback.html","Sign in to send a report and check its status."),link("Academy announcements","learning-hub.html#announcements","Read published academy updates.")],note:"Do not share passwords, school IDs or unnecessary personal information in a doubt or report."},
      {title:"Install the app or keep studying in your browser",description:"The academy works in the browser, and supported devices can install it as a free web app.",bullets:["Follow the install instructions for your device if you want an app icon.","Prepare public offline tools while connected to the internet.","Return to your course, practise and revise regularly."],links:[link("Install the academy app","install-app.html","Instructions for Android, iPhone and computers."),link("Open "+topic,topicURL("article.html"),"Start studying the selected chapter."),link("Search academy","search.html","Find your next topic.")],note:"Installation is optional. Offline availability is limited to saved public resources; online tests, newly published lessons and personal records need internet."}
    ];
  }
  function makeLink(x){const a=el("a",null,"tour-feature-link");a.href=x.href;a.append(el("strong",x.label+" →"),el("span",x.description));return a;}
  function populateTopics(){
    $("tour-topic").replaceChildren(...chapters[state.course].map(x=>opt(x[0],x[0])));
    $("tour-topic").value=state.topic;
  }
  function render(focus=false){
    $("tour-course").value=state.course;$("tour-topic").value=state.topic;
    const active=state.mode==="active",summary=state.mode==="complete"||state.mode==="skipped";
    $("tour-intro").hidden=state.mode!=="intro";$("tour-active").hidden=!active;$("tour-summary").hidden=!summary;
    if(active){
      const d=content()[state.step];
      $("tour-step-count").textContent=(state.step+1)+" / "+STEP_COUNT;
      $("tour-progress").setAttribute("aria-valuenow",String(state.step+1));$("tour-progress-fill").style.width=((state.step+1)/STEP_COUNT*100)+"%";
      const buttons=names.map((label,i)=>{
        const li=el("li"),b=el("button");b.type="button";if(i===state.step)b.setAttribute("aria-current","step");
        b.append(el("span",i+1,"tour-step-number"),el("span",label));b.addEventListener("click",()=>{state.step=i;render(true);});li.append(b);return li;
      });
      $("tour-steps").replaceChildren(...buttons);
      $("tour-step-label").textContent="Step "+(state.step+1)+" of "+STEP_COUNT;
      $("tour-step-title").textContent=d.title;$("tour-step-description").textContent=d.description;$("tour-step-list").replaceChildren(...d.bullets.map(x=>el("li",x)));
      $("tour-step-links").replaceChildren(...d.links.map(makeLink));$("tour-step-note").textContent=d.note;
      $("tour-back").disabled=state.step===0;$("tour-next").textContent=state.step===STEP_COUNT-1?"Finish tour":"Next →";
      if(focus)$("tour-step-title").focus();
    }else if(summary){
      const done=state.mode==="complete";
      $("tour-summary-title").textContent=done?"You're ready to start learning":"Explore at your own pace";
      $("tour-summary-copy").textContent=done?"You have finished the guide. Start with your selected chapter, practise a few questions and create a study routine.":"You can return to the optional tour whenever you want. Here are useful places to begin.";
      $("tour-resume").hidden=done;
      $("tour-next-study").replaceChildren(makeLink(link("Study "+state.topic,topicURL("article.html"),courses[state.course]+" · chapter resources")),makeLink(link("Practise "+state.topic,topicURL("practice.html"),"Start a practice session when questions are available.")),makeLink(link("Open study planner","study-planner.html","Create your own routine.")));
      if(focus)$("tour-summary-title").focus();
    }
    save();
  }
  function begin(){state.mode="active";render(true);}
  function skip(){state.mode="skipped";render(true);}
  function restart(){state.step=0;state.mode="active";render(true);}
  $("tour-course").replaceChildren(...Object.entries(courses).map(([v,label])=>opt(v,label)));
  $("tour-course").value=state.course;populateTopics();
  $("tour-course").addEventListener("change",()=>{
    const c=$("tour-course").value;if(!hasCourse(c)){render();return;}
    state.course=c;state.topic=chapters[c][0][0];populateTopics();render();
  });
  $("tour-topic").addEventListener("change",()=>{const topic=$("tour-topic").value;if(hasTopic(state.course,topic))state.topic=topic;render();});
  $("tour-start").addEventListener("click",begin);$("tour-resume").addEventListener("click",begin);
  $("tour-skip-intro").addEventListener("click",skip);$("tour-skip").addEventListener("click",skip);
  $("tour-restart").addEventListener("click",restart);$("tour-reset").addEventListener("click",restart);
  $("tour-back").addEventListener("click",()=>{if(state.mode==="active"&&state.step>0){state.step--;render(true);}});
  $("tour-next").addEventListener("click",()=>{if(state.mode!=="active")return;if(state.step<STEP_COUNT-1)state.step++;else state.mode="complete";render(true);});
  const network=()=>{$("tour-offline").hidden=navigator.onLine;};
  window.addEventListener("online",network);window.addEventListener("offline",network);network();
  $("tour-preferences").hidden=false;$("tour-welcome-actions").hidden=false;render();
})();
