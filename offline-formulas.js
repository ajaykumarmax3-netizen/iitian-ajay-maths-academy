(() => {
  'use strict';
  const data=window.AcademyFormulaData;
  const list=document.getElementById('formula-list');
  const count=document.getElementById('formula-count');
  const course=document.getElementById('formula-course');
  const search=document.getElementById('formula-search');
  if(!data || !list || !count || !course || !search) return;
  const rows=[];
  for(const [level,topics] of Object.entries(data)){
    const label=level==='class11'?'Class 11':'Class 12';
    for(const [topic,formulas] of Object.entries(topics)){
      for(const [name,formula,note,latex] of formulas) rows.push({level,label,topic,name,formula,note,latex});
    }
  }
  const node=(tag,value,css)=>{const el=document.createElement(tag);if(window.AcademyMath)window.AcademyMath.setText(el,value);else el.textContent=value;if(css)el.className=css;return el;};
  function render(){
    const q=search.value.trim().toLowerCase();
    const matches=rows.filter(r=>(course.value==='all'||course.value===r.level)&&[r.label,r.topic,r.name,r.formula,r.note].join(' ').toLowerCase().includes(q));
    count.textContent=matches.length+' of '+rows.length+' formulas';
    const fragment=document.createDocumentFragment();
    for(const r of matches){
      const article=document.createElement('article');article.className='pwa-formula';
      const formula=node('p',r.formula,'pwa-expression');if(r.latex&&window.AcademyMath)window.AcademyMath.setText(formula,'\\['+r.latex+'\\]',r.formula);
      article.append(node('p',r.label+' · '+r.topic,'pwa-meta'),node('h3',r.name),formula,node('p',r.note));
      fragment.append(article);
    }
    if(!matches.length)fragment.append(node('p','No matching formulas. Try a different search.'));
    list.replaceChildren(fragment);
  }
  // A search result can open the exact formula using a local URL fragment.
  const initial=new URLSearchParams(location.hash.slice(1));
  const level=initial.get("course"),topic=initial.get("topic"),name=initial.get("name");
  if(rows.some(r=>r.level===level&&r.topic===topic&&r.name===name)){
    course.value=level;search.value=topic+" "+name;
  }
  search.addEventListener('input',render);
  course.addEventListener('change',render);
  render();
})();
