# IITian Ajay Maths Academy

Independent, static Mathematics education site for Class 11, Class 12, JEE Main and JEE Advanced.

## Structure
- index.html: public home page
- class11.html, class12.html, jee.html: learning pathways and chapter search
- resources.html: searchable chapter library
- article.html + chapters.js: starter concepts and worked examples
- practice.html: original interactive practice quizzes
- about.html: academy information and contact
- academy-v2.css + app.js: shared interface and client-side interactions
- ug.html and pg.html: legacy URLs now offer current courses
- sitemap.xml: current public page URLs

## Publish
GitHub Pages can serve these static files from the root of main. No backend, API key or paid dependency is needed. Keep the existing Google verification file.

## Update content
Edit chapters.js to enrich chapter content. Each chapter entry contains title, category, symbol, overview, key concept, practice question, worked explanation. Course and resource card HTML is static for discoverability; keep it in sync when adding new chapters. The quiz questions are maintained in app.js. All quiz questions are original practice, not official PYQs. Add links to real PDFs or YouTube videos only after publication. Student authentication and the dashboard are prepared in this branch. Follow STUDENT-PORTAL-SETUP.md before launch. AI assistance, a full PYQ library and admin dashboard are not implemented yet.

Previous website backed up in branch backup-before-redesign-2026-12-24.
