/* Curated, on-device academy search. No queries are sent to a search service. */
"use strict";
(function(root){
  const courses={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics",all:"All courses"};
  const kinds={chapter:"Chapter",formula:"Formula",practice:"Practice",pdf:"PDF",notes:"Notes",video:"Video lecture",pyq:"PYQ",resource:"Study resource",announcement:"Announcement",tool:"Study tool",account:"Student feature",page:"Academy page"};
  const group={chapter:"chapters",formula:"formulas",practice:"practice",pdf:"materials",notes:"materials",video:"materials",pyq:"materials",resource:"materials",announcement:"materials",tool:"tools",account:"account",page:"pages"};
  const aliases={
    "matrices":"matrix","matrics":"matrix","matrixes":"matrix","awyuha":"matrix","आव्यूह":"matrix","आव्यूहों":"matrix",
    "determinants":"determinant","सारणिक":"determinant","saranik":"determinant",
    "sets":"set","समुच्चय":"set","samucchay":"set","samuchay":"set",
    "functions":"function","relations":"relation","derivatives":"derivative","differentiation":"derivative","अवकलन":"derivative","avkalan":"derivative",
    "integrals":"integral","integration":"integral","integraton":"integral","integrtion":"integral","समाकलन":"integral","samkaln":"integral","samakalan":"integral",
    "trigonometry":"trigonometric","trigonometri":"trigonometric","trignometry":"trigonometric","trigonmetry":"trigonometric","त्रिकोणमिति":"trigonometric","trikonmiti":"trigonometric",
    "probablity":"probability","probabilty":"probability","प्रायिकता":"probability","prayikta":"probability","vectors":"vector","सदिश":"vector",
    "formulas":"formula","formulae":"formula","सूत्र":"formula","sutra":"formula","फॉर्मूला":"formula",
    "दैनिक":"daily","questions":"question","mcqs":"question","mcq":"question","प्रश्न":"question","sawal":"question",
    "lectures":"lecture","videos":"video","वीडियो":"video","notes":"note","नोट्स":"note",
    "परीक्षा":"test","tests":"test","quizzes":"quiz","papers":"paper","revision":"revise","रिवीजन":"revise",
    "flashcards":"flashcard","flash":"flashcard","badges":"badge","achievements":"achievement","calculators":"calculator",
    "download":"download","पीडीएफ":"pdf","कैलकुलेटर":"calculator","सर्च":"search","कक्षा":"class"
  };
  const stop=new Set(["a","an","the","of","for","to","in","and","or","with","what","how","is","are","me","mein","ka","ki","ke","ko","k","se","kaise","kya","mujhe","chahiye","का","की","के","में","से","और","कैसे","क्या","चाहिए"]);
  function normalize(v){
    return String(v??"").normalize("NFKC").toLowerCase()
      .replace(/[−–—]/g,"-").replace(/&/g," and ")
      .replace(/\b(?:class|std|standard|grade)\s*(?:11|xi)\b|\b11th\b|कक्षा\s*११|कक्षा\s*11/gu," class11 ")
      .replace(/\b(?:class|std|standard|grade)\s*(?:12|xii)\b|\b12th\b|कक्षा\s*१२|कक्षा\s*12/gu," class12 ")
      .replace(/[^\p{L}\p{N}\p{M}]+/gu," ").trim().split(/\s+/).filter(Boolean).map(w=>aliases[w]||w).join(" ");
  }
  const terms=v=>normalize(v).split(" ").filter(w=>w&&!stop.has(w));
  const words=v=>new Set(terms(v));
  const url=(page,course,topic)=>page+"?level="+encodeURIComponent(course)+"&topic="+encodeURIComponent(topic);
  const chapterAlias={
    "Sets":"set theory union intersection subset complement venn samucchay",
    "Relations & Functions":"domain range mapping relation function",
    "Trigonometric Functions":"trig sin cos tan identity angle trikonmiti",
    "Complex Numbers & Quadratic Equations":"imaginary number quadratic root discriminant complex",
    "Linear Inequalities":"inequality interval",
    "Permutations & Combinations":"pnc permutation combination counting ncr npr",
    "Binomial Theorem":"binomial expansion",
    "Sequences & Series":"ap gp arithmetic geometric progression sequence series",
    "Straight Lines":"coordinate geometry slope line",
    "Conic Sections":"circle parabola ellipse hyperbola conic",
    "Introduction to 3D Geometry":"3d coordinate geometry distance midpoint",
    "Limits & Derivatives":"limit calculus derivative differentiation avkalan",
    "Continuity & Differentiability":"continuous continuity calculus derivative chain rule",
    "Applications of Derivatives":"tangent normal maxima minima increasing decreasing optimization aod",
    "Integrals":"integration integral calculus antiderivative samakalan",
    "Applications of Integrals":"area under curve area between curves",
    "Differential Equations":"ode differential equation separation variables",
    "Matrices":"matrix transpose inverse row column",
    "Determinants":"det determinant inverse adjoint cofactor",
    "Vector Algebra":"vector dot cross projection",
    "Three Dimensional Geometry":"3d line plane geometry",
    "Probability":"probability bayes conditional independent chance",
    "Statistics":"mean variance standard deviation",
    "Linear Programming":"lpp optimization feasible region",
    "Inverse Trigonometric Functions":"inverse trig arcsin arccos arctan principal value"
  };
  const publicPages=[
    ["start","page","Getting started & guided tour","start-here.html","Learn how to use course resources, tests, revision tools and personal learning features.","start here onboarding beginner guided tour welcome website guide help beginner नया शुरुआत",false,true],
    ["home","page","Academy home","index.html","Explore the academy's courses and public learning tools.","home homepage website academy",false,true],
    ["course11","page","Class 11 Mathematics","class11.html","Explore Class 11 chapter resources.","class11 class 11 xi foundation syllabus",false,false,"class11"],
    ["course12","page","Class 12 Mathematics","class12.html","Explore Class 12 chapter resources.","class12 class 12 xii board syllabus",false,false,"class12"],
    ["jee","page","JEE Mathematics","jee.html","JEE Main and Advanced mathematics learning resources.","jee main advanced entrance syllabus",false,false,"jee"],
    ["resources","page","Chapter resource library","resources.html","Browse all available chapter pages.","chapter resource study material note pdf lecture",false,false],
    ["hub","page","Learning hub","learning-hub.html","Find formulas, lectures and study tools.","learning hub formula video lecture announcement",false,false],
    ["iaa-notes","notes","IAA Maths Notes","iaa-notes.html","Chapter-wise starter recaps and published resources for Class 11, Class 12 and JEE.","iaa note maths mathematics iitian ajay maths academy class11 class12 jee written chapter concept",false,true],
    ["concept-notes","notes","Interactive mathematics concept notes","concept-notes.html","Study starter chapter concepts, formulas, examples and self-checks.","concept note theory recap interactive study class11 class12 jee",false,true],
    ["formula","tool","Offline formula library","offline-formulas.html","Browse and search selected Class 11 and 12 formulas.","formula reference sutra sheet formula library jee",false,true],
    ["practice","practice","Chapter-wise practice and online tests","practice.html","Choose a course and chapter to practise questions or take a timed test.","practice question mcq quiz online test class11 class12 jee",false,false],
    ["dpp","practice","Daily Practice Problems (DPP)","daily-practice.html","Try the rotating daily question set.","daily practice problem dpp daily quiz question class11 class12 jee",false,false],
    ["mock","practice","Full syllabus mock tests","mock-test.html","Take timed mock tests from the available question bank.","mock test exam paper full syllabus online jee class11 class12",false,false],
    ["flashcards","tool","Flashcards & smart revision","flashcards.html","Recall formulas, reveal answers and schedule your next review.","flashcard smart revise spaced repetition hard easy memory formula",false,true],
    ["assistant","tool","Advanced mathematics assistant","math-assistant.html","Work through supported equations, calculus and calculations.","math solver assistant solve answers step by step equation derivative integral",false,true],
    ["geometry","tool","Venn diagrams & geometry visualizer","geometry-visualizer.html","Explore set operations, De Morgan’s laws, triangles, circles and straight lines.","venn sets union intersection complement difference geometry triangle circle straight line diagram",false,true],
    ["lab","tool","Interactive mathematics lab & graph visualizer","math-lab.html","Explore graphs, functions, conics and matrix transformations.","graph plot visualizer geometry conic function curve lab",false,true],
    ["calc","tool","Scientific & matrix calculator","calculator.html","Perform numerical and matrix calculations including determinant, inverse, rank and linear systems.","calculator scientific matrix determinant inverse rank rref row reduction arithmetic",false,true],
    ["tic-game","tool","Tic-Tac-Toe (X & O)","maths-games.html#tic-tac-toe","Play against the computer or a friend, with three difficulty levels.","game games tic tac toe cross circle x o strategy logic brain training noughts crosses",false,true],
    ["puzzle-game","tool","Maths Puzzle Challenge","maths-games.html#maths-puzzle","Build a target number using arithmetic and number tiles.","game games math maths puzzle arithmetic addition subtraction multiplication number challenge brain training mental maths",false,true],
    ["sudoku-game","tool","Sudoku Puzzle","maths-games.html#sudoku","Solve a 9 × 9 logic puzzle with unique solutions, hints, notes and three difficulty levels.","sudoku sudoko games logic puzzle number grid brain training 9x9 mental maths",false,true],
    ["latex","tool","LaTeX mathematics notation guide","latex-guide.html","Try mathematical notation and rendering.","latex math equation symbol typing notation editor",false,false],
    ["lectures","page","Video lectures","learning-hub.html#lectures","Browse published lecture titles and watch lessons when available.","video lecture youtube class recorded teaching",false,false],
    ["announcements","page","Academy announcements","learning-hub.html#announcements","Read published academy updates.","announcement notice update news",false,false],
    ["portfolio","page","Teacher portfolio & demo lectures","teacher-portfolio.html","Learn about Ajay Kumar's teaching profile and portfolio.","teacher portfolio cv resume demo lecture educator ajay placement",false,false],
    ["about","page","About the academy","about.html","Learn about the academy and its approach.","about academy founder contact teacher ajay",false,false],
    ["app","page","Install the free academy app","install-app.html","Install the academy PWA and prepare offline study tools.","app install mobile phone pwa offline download",false,true],
    ["login","account","Student login & registration","login.html","Create or sign in to a student account, or recover your password.","login sign in register registration signup password forgot reset account",false,false],
    ["dashboard","account","Student dashboard","dashboard.html","Access your personal course and learning progress.","student dashboard account profile progress",true,false],
    ["performance","account","Student performance analysis","student-performance.html","Review your own scores and chapter-wise performance.","student performance analysis accuracy score results statistics",true,false],
    ["report","account","Student performance report & PDF","student-report.html","View and print your personal learning report.","student report performance report pdf download print results",true,false],
    ["achievements","account","Student achievements & gamification","student-achievements.html","See your personal XP, badges, streaks and learning levels.","achievement gamification xp badge streak level weekly goals mastery",true,false],
    ["planner","account","Personalized study planner","study-planner.html","Create a study timetable and manage daily tasks.","study planner timetable schedule personalized exam target study plan",true,false],
    ["revision","account","Bookmarks & revision notebook","student-revision.html","Review bookmarked and previously incorrect questions.","bookmark revise notebook mistakes saved question",true,false],
    ["doubts","account","Submit a mathematics doubt","student-doubts.html","Ask a private mathematics question and read your teacher's reply.","doubt ask teacher question answer solution",true,false],
    ["feedback","account","Student feedback & question reports","feedback.html","Send feedback or report an incorrect question.","feedback report error mistake question bug",true,false],
    ["privacy","page","Privacy notice","privacy.html","Read how your learning information is used.","privacy safety data personal security policy",false,false]
  ];
  function entry(id,type,title,course,topic,detail,keywords,href,login=false,offline=false){
    return {id,type,category:group[type],label:kinds[type],title,course,topic,detail,keywords,href,login,offline};
  }
  function build(chapters,formulas){
    const entries=publicPages.map(([id,type,title,href,detail,keywords,login,offline,course="all"])=>entry("page:"+id,type,title,course,"",detail,keywords,href,login,offline));
    for(const [course,items] of Object.entries(chapters||{})){
      if(!Object.hasOwn(courses,course)||course==="all"||!Array.isArray(items))continue;
      for(const x of items){const [topic,category,symbol,description,result]=x;const alt=chapterAlias[topic]||"";
        entries.push(entry("chapter:"+course+":"+topic,"chapter",topic+" — chapter resources",course,topic,description,"iaa maths chapter note pdf study material lecture "+category+" "+alt+" "+result,url("article.html",course,topic)));
        entries.push(entry("concept:"+course+":"+topic,"notes",topic+" — interactive concept notes",course,topic,"Starter concept recap, formulas, worked example and self-check.","iaa maths concept note theory recap interactive "+category+" "+alt,"concept-notes.html#"+new URLSearchParams({level:course,topic}),false,true));
        entries.push(entry("practice:"+course+":"+topic,"practice",topic+" — practice questions",course,topic,"Choose this chapter for practice or an online test (when questions are available).","practice question quiz mcq test exercise online "+category+" "+alt,url("practice.html",course,topic)));
      }
    }
    for(const [course,topics] of Object.entries(formulas||{})){
      if(!["class11","class12"].includes(course))continue;
      for(const [topic,items] of Object.entries(topics))for(const [name,formula,note] of items){
        const hash=new URLSearchParams({course,topic,name}).toString();
        entries.push(entry("formula:"+course+":"+topic+":"+name,"formula",name+" — "+topic,course,topic,formula,"formula "+note+" "+(chapterAlias[topic]||""),"offline-formulas.html#"+hash,false,true));
      }
    }
    return entries;
  }
  function published(materials,announcements,chapters){
    const rows=[],seen=new Set(),types={pdf:"pdf",notes:"notes",video:"video",pyq:"pyq",question:"resource"};
    for(const m of materials||[]){
      if(!m||m.published!==true||typeof m.id!=="string"||seen.has("m:"+m.id)||!Object.hasOwn(types,m.kind)||!["class11","class12","jee"].includes(m.course)||!chapters[m.course]?.some(c=>c[0]===m.topic)||typeof m.title!=="string"||!m.title.trim())continue;
      seen.add("m:"+m.id);const type=types[m.kind];const title=m.title.trim().slice(0,180);
      rows.push(entry("material:"+m.id,type,title,m.course,m.topic,kinds[type]+" published in "+m.topic+". Open the chapter to view it.","iaa published "+kinds[type]+" study resource "+(type==="pdf"?"download pdf note":"")+" "+(chapterAlias[m.topic]||""),url("article.html",m.course,m.topic)+"#lesson-content"));
    }
    for(const m of announcements||[]){
      if(!m||m.published!==true||typeof m.id!=="string"||seen.has("a:"+m.id)||!Object.hasOwn(courses,m.audience)||typeof m.title!=="string"||!m.title.trim())continue;
      seen.add("a:"+m.id);rows.push(entry("announcement:"+m.id,"announcement",m.title.trim().slice(0,180),m.audience,"","Published academy announcement.","announcement notice update","learning-hub.html#announcements"));
    }
    return rows;
  }
  function editDistance(a,b,max){
    if(Math.abs(a.length-b.length)>max)return max+1;
    let p=Array.from({length:b.length+1},(_,i)=>i);
    for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(c[j-1]+1,p[j]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c;}
    return p[b.length];
  }
  function compile(items){return items.map(item=>({...item,_title:normalize(item.title),_main:words(item.title+" "+item.topic),_tags:words(item.keywords+" "+item.label+" "+(item.course==="all"?"":courses[item.course])),_details:words(item.detail)}));}
  function rank(index,q,{course="all",category="all"}={}){
    const tokens=[...new Set(terms(String(q??"").slice(0,160)))].slice(0,12),phrase=tokens.join(" ");
    const results=[];
    for(const item of index){
      if(category!=="all"&&item.category!==category)continue;
      if(course!=="all"&&item.course!==course&&item.course!=="all"&&!(course==="jee"&&item.type==="formula"))continue;
      let score=0,fuzzy=false,missing=false;
      for(const token of tokens){
        let best=0;
        if(item._main.has(token))best=18;
        else if(item._tags.has(token))best=11;
        else if(item._details.has(token))best=6;
        else if(token.length>=3&&Array.from(item._main).some(w=>w.length>=token.length&&w.startsWith(token)))best=12;
        else if(token.length>=4&&!/\d/.test(token)){
          const max=token.length>=7?2:1;
          if(Array.from(item._main).some(w=>w.length>=4&&editDistance(token,w,max)<=max)){best=4;fuzzy=true;}
          else if(Array.from(item._tags).some(w=>w.length>=4&&editDistance(token,w,max)<=max)){best=2;fuzzy=true;}
        }
        if(!best){missing=true;break;}score+=best;
      }
      if(missing)continue;
      if(phrase&&item._title===phrase)score+=55;else if(phrase&&item._title.includes(phrase))score+=18;
      // Intent terms favour specific results over generic chapter pages.
      if(tokens.includes("formula")&&item.type==="formula")score+=21;
      if(tokens.includes("pdf")&&item.type==="pdf")score+=25;
      if(tokens.includes("video")||tokens.includes("lecture")){if(item.type==="video")score+=20;}
      if(tokens.includes("question")||tokens.includes("practice")||tokens.includes("mcq")){if(item.type==="practice")score+=20;}
      if(tokens.includes("note")&&item.type==="notes")score+=20;
      if(tokens.includes("chapter")&&item.type==="chapter")score+=10;
      const intents=["formula","pdf","video","lecture","question","practice","note","test","quiz","download","calculator"];
      const topic=normalize(item.topic);
      if(topic&&tokens.includes(topic))score+=9;
      if(item.type==="chapter"&&tokens.length&&!tokens.some(t=>intents.includes(t))&&tokens.some(t=>words(item.topic).has(t)))score+=17;
      results.push({...item,score,fuzzy});
    }
    return results.sort((a,b)=>b.score-a.score||Number(a.fuzzy)-Number(b.fuzzy)||a.title.localeCompare(b.title,"en")||a.id.localeCompare(b.id));
  }
  root.AcademySearchEngine=Object.freeze({build,published,compile,rank,normalize,terms,courses,kinds,editDistance});
})(typeof window==="object"?window:globalThis);
