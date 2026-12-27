"use strict";
const qs=(s,p=document)=>p.querySelector(s);
const qsa=(s,p=document)=>Array.from(p.querySelectorAll(s));
const menu=qs(".menu-toggle");
if(menu){const nav=qs("#main-nav");menu.addEventListener("click",()=>{const open=menu.getAttribute("aria-expanded")==="true";menu.setAttribute("aria-expanded",String(!open));nav.classList.toggle("open",!open)});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.getAttribute("aria-expanded")==="true"){menu.setAttribute("aria-expanded","false");nav.classList.remove("open");menu.focus()}});qsa("a",nav).forEach(a=>a.addEventListener("click",()=>{menu.setAttribute("aria-expanded","false");nav.classList.remove("open")}))}
const search=qs("#chapter-search");
if(search){const cat=qs("#category-filter"),level=qs("#level-filter"),cards=qsa(".chapter-card");const filter=()=>{let n=0;const term=search.value.toLowerCase().trim();cards.forEach(c=>{const match=c.dataset.search.includes(term)&&(!cat.value||c.dataset.category===cat.value)&&(!level||!level.value||c.dataset.level===level.value);c.hidden=!match;if(match)n++});qs("#result-count").textContent=n+" "+(n===1?"chapter":"chapters");qs("#empty-results").hidden=n!==0};[search,cat,level].filter(Boolean).forEach(e=>e.addEventListener(e===search?"input":"change",filter));qs("#clear-filters").addEventListener("click",()=>{search.value="";cat.value="";if(level)level.value="";filter();search.focus()});filter()}
const courseNames={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics"};
const query=new URLSearchParams(location.search);
const normalizeLevel=s=>({"class 11":"class11","class 12":"class12","class11":"class11","class12":"class12","jee":"jee"}[(s||"").toLowerCase()]||"");
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null){if(window.AcademyMath)window.AcademyMath.setText(e,text);else e.textContent=text;}if(cls)e.className=cls;return e};
const link=(label,href,cls)=>{const e=make("a",label,cls);e.href=href;return e};
const chapterURL=(level,title)=>"article.html?level="+encodeURIComponent(level)+"&topic="+encodeURIComponent(title);
const lesson=qs("#lesson-content");
if(lesson && window.ACADEMY_CHAPTERS){
  const all=window.ACADEMY_CHAPTERS;
  const aliases={"trigonometry":"Trigonometric Functions","complex numbers":"Complex Numbers & Quadratic Equations","vectors & 3d geometry":"Vector Algebra","jee main questions":"JEE Main Practice"};
  let level=normalizeLevel(query.get("level"));
  let name=query.get("subject")||query.get("topic")||"";
  let items=level?all[level]:[];
  const match=(list,title)=>list.find(c=>c[0].toLowerCase()===title.toLowerCase());
  let item=match(items,name);
  if(!item&&aliases[name.toLowerCase()])item=match(items,aliases[name.toLowerCase()]);
  if(!item&&!level){for(const k of Object.keys(all)){item=match(all[k],name)||match(all[k],aliases[name.toLowerCase()]||"");if(item){level=k;items=all[k];break}}}
  if(item){
    const [title,cat,symbol,desc,formula,question,answer]=item;
    document.title=title+" | IITian Ajay Maths Academy";
    qs("#lesson-title").textContent=title;qs("#lesson-category").textContent=cat;qs("#lesson-description").textContent=desc;
    const crumb=qs("#lesson-breadcrumb");crumb.replaceChildren(link(courseNames[level],level+".html","crumb"),document.createTextNode(" / Chapter"));
    const box=(heading)=>{const section=make("section",null,"lesson-box");section.append(make("h2",heading));return section};
    const a=box("Core concept");a.append(make("p",desc),make("div",formula,"formula"));
    const b=box("Worked practice example");b.append(make("p",question));const details=make("details");details.append(make("summary","Reveal the solution"),make("p",answer));b.append(details);
    const c=box("Continue learning");c.id="chapter-continue";c.append(make("p","This is a starter resource. Full notes, videos and PYQs will be added as they are published."),link("Practise this chapter →","practice.html?level="+encodeURIComponent(level)+"&topic="+encodeURIComponent(title),"text-link"));
    c.append(link("Interactive concept notes →","concept-notes.html#"+new URLSearchParams({level,topic:title}),"btn navy"));
    lesson.replaceChildren(a,b,c);
    const aside=qs("#lesson-aside");aside.append(make("h3",courseNames[level]),make("p","Explore other chapters"));
    items.forEach(x=>{const l=link(x[0],chapterURL(level,x[0]));if(x===item)l.setAttribute("aria-current","page");aside.append(l)});
  }else{qs("#lesson-title").textContent="Choose a chapter";qs("#lesson-description").textContent="This older chapter link is no longer available. Browse our current resources.";lesson.replaceChildren(link("Browse all chapters →","resources.html","btn navy"))}
}
const quizSets={
class11:[
["How many subsets does a set with 5 elements have?",["10","25","32","120"],2,"A set with n elements has 2ⁿ subsets. Hence 2⁵ = 32."],
["If sin θ = 3/5 and θ is acute, what is cos θ?",["3/5","4/5","−4/5","5/4"],1,"cos²θ = 1 − 9/25 = 16/25. Since θ is acute, cos θ = 4/5."],
["Find the common difference of 7, 12, 17, 22, …",["4","5","7","12"],1,"Subtract consecutive terms: 12 − 7 = 5."],
["What is the slope of the line y = 3x − 2?",["−2","−3","2","3"],3,"The coefficient of x in y = mx + c is the slope m = 3."],
["Evaluate lim(x→3) (x²−9)/(x−3).",["0","3","6","Does not exist"],2,"Factor x²−9=(x−3)(x+3), so the limit is 3+3=6."]
],
class12:[
["Find the determinant of [[2, 1], [3, 4]].",["5","8","11","−5"],0,"det = 2×4 − 1×3 = 5."],
["Which function is continuous but not differentiable at x = 0?",["x²","sin x","|x|","eˣ"],2,"The left derivative of |x| at zero is −1 and the right derivative is 1."],
["Evaluate ∫₀² x dx.",["1","2","4","8"],1,"[x²/2]₀² = 2."],
["What is the dot product of (2,1,0) and (1,−2,3)?",["0","1","2","−2"],0,"2×1 + 1×(−2) + 0×3 = 0."],
["If P(A∩B)=0.12 and P(B)=0.3, what is P(A|B)?",["0.04","0.12","0.36","0.4"],3,"P(A|B) = P(A∩B)/P(B) = 0.12/0.3 = 0.4."]
],
jee:[
["If α and β are roots of x²−7x+10=0, find α²+β².",["29","39","49","59"],0,"α+β=7 and αβ=10, so α²+β² = 49−20=29."],
["Evaluate lim(x→0) sin(3x)/x, with x in radians.",["0","1","3","∞"],2,"Rewrite as 3·sin(3x)/(3x). The standard limit is 1."],
["Find the derivative of x² sin x.",["2x cos x","x² cos x","2x sin x","2x sin x+x² cos x"],3,"Apply the product rule to x² and sin x."],
["How many integer solutions satisfy x+y=6, x≥0, y≥0?",["6","7","8","12"],1,"x can be 0,1,2,3,4,5,6 and each determines y. There are 7 solutions."],
["For a,b>0 with a+b=12, what is the largest possible value of ab?",["24","30","36","48"],2,"AM–GM: ab≤((a+b)/2)²=36, with equality when a=b=6."]
]};
const quiz=qs("#quiz-body");
if(quiz){
  const sel=qs("#quiz-level");const requested=normalizeLevel(query.get("level"));if(requested)sel.value=requested;
  let idx=0,answers=[],selected=null;
  const questions=()=>quizSets[sel.value];
  const render=()=>{
    quiz.replaceChildren();
    const list=questions();
    if(idx>=list.length){
      const score=answers.filter((a,i)=>a===list[i][2]).length;
      quiz.append(make("div",score+" / "+list.length,"quiz-score"),make("h2","Practice complete"),make("p","Review your answers and practise any concepts that need attention."));
      list.forEach((q,i)=>{const row=make("div",null,"review-row");row.append(make("strong",(i+1)+". "+q[0]),make("small","Your answer: "+q[1][answers[i]]+" • Correct: "+q[1][q[2]]),make("p",q[3]));quiz.append(row)});
      const retry=make("button","Try again","btn navy");retry.type="button";retry.onclick=reset;quiz.append(retry);window.dispatchEvent(new CustomEvent("academy:quiz-complete",{detail:{course:sel.value,score,total:list.length}}));return;
    }
    const q=list[idx];quiz.append(make("div","Question "+(idx+1)+" of "+list.length,"small-label"));
    const progress=make("div",null,"quiz-progress");progress.setAttribute("aria-label","Quiz progress");progress.setAttribute("role","progressbar");progress.setAttribute("aria-valuemin","0");progress.setAttribute("aria-valuemax",String(list.length));progress.setAttribute("aria-valuenow",String(idx));const bar=make("div");bar.style.width=(idx/list.length*100)+"%";progress.append(bar);quiz.append(progress,make("h2",q[0],"quiz-question"));
    const options=make("div",null,"quiz-options"),feedback=make("div",null,"feedback");feedback.setAttribute("aria-live","polite");feedback.hidden=true;
    const next=make("button",idx===list.length-1?"View results →":"Next question →","btn navy");next.type="button";next.disabled=true;
    const buttons=q[1].map((option,i)=>{const b=make("button",String.fromCharCode(65+i)+". "+option,"quiz-option");b.type="button";b.addEventListener("click",()=>{if(selected!==null)return;selected=i;answers[idx]=i;buttons.forEach((x,j)=>{x.disabled=true;if(j===q[2])x.classList.add("correct");else if(j===i)x.classList.add("incorrect")});feedback.replaceChildren(make("strong",i===q[2]?"Correct!":"Not quite."),make("p",q[3]));feedback.hidden=false;next.disabled=false;next.focus()});options.append(b);return b});
    next.onclick=()=>{idx++;selected=null;render()};const actions=make("div",null,"quiz-actions");actions.append(next);quiz.append(options,feedback,actions)
  };
  const reset=()=>{idx=0;selected=null;answers=[];render()};
  sel.addEventListener("change",reset);reset()
}

