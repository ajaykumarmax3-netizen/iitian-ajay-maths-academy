"use strict";
(() => {
  const status = document.getElementById("tp-demo-status");
  const results = document.getElementById("tp-demo-results");
  if (!status || !results) return;
  const video = window.AcademyVideo;
  const student = window.AcademyStudent;
  const element = (tag, value, cls) => {
    const node = document.createElement(tag);
    if (value !== undefined && value !== null) node.textContent = value;
    if (cls) node.className = cls;
    return node;
  };
  async function load() {
    if (!student?.api || !video) {
      status.textContent = "Demo lectures could not load. You can still visit the YouTube channel.";
      return;
    }
    try {
      const response = await student.api.from("academy_materials")
        .select("id,course,topic,kind,title,body,url,published")
        .eq("published", true).eq("kind", "video").ilike("title", "Demo:%")
        .order("created_at", { ascending: false }).order("id", { ascending: false }).limit(12);
      if (response.error) throw response.error;
      const seen = new Set();
      const cards = [];
      for (const row of response.data || []) {
        if (row.published !== true || row.kind !== "video" || !/^Demo:\s*/i.test(row.title || "")) continue;
        const id = video.videoId(row.url);
        const title = row.title.replace(/^Demo:\s*/i, "").trim();
        if (!id || !title || seen.has(id)) continue;
        seen.add(id);
        const card = element("article", null, "tp-video");
        card.append(element("p", [student.courseNames?.[row.course], row.topic].filter(Boolean).join(" · "), "tp-meta"));
        card.append(element("h4", title));
        if (row.body) card.append(element("p", row.body));
        const controls = element("div", null, "actions");
        // Reuse the existing privacy-enhanced player. A valid YouTube ID is required; no content loads from YouTube until a visitor chooses to play.
        video.add(controls, "https://www.youtube.com/watch?v=" + id, title);
        for (const control of controls.querySelectorAll("button,a")) {
          control.setAttribute("aria-label", control.textContent.trim().replace(/\s*↗$/, "") + ": " + title);
        }
        card.append(controls);
        cards.push(card);
      }
      results.replaceChildren(...cards);
      status.textContent = cards.length
        ? "Showing " + cards.length + " published demo " + (cards.length === 1 ? "lecture." : "lectures.") + " Choose Play here or watch on YouTube."
        : "No recorded demo lectures have been published yet. In the meantime, explore the written teaching sample above.";
    } catch {
      status.textContent = "Demo lectures are temporarily unavailable. Please refresh or visit the YouTube channel.";
    }
  }
  load();
})();
