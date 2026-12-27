"use strict";
(() => {
  const sources = new Set(["practice","chapter_test","mock","dpp","revision","feedback"]);
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const link = (question,source) => {
    const a = document.createElement("a"), p = new URLSearchParams({source:sources.has(source)?source:"feedback",category:"question_error"});
    if(uuid.test(String(question?.id)))p.set("question",question.id);
    a.href="feedback.html?"+p.toString();
    a.className="btn";
    a.textContent="Report question error ↗";
    a.setAttribute("aria-label","Report question error (opens a new tab)");
    a.target="_blank";a.rel="noopener noreferrer";
    return a;
  };
  window.AcademyReport = Object.freeze({link});
})();
