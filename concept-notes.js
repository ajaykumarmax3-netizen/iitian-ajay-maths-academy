/* No accounts, database writes, or test score changes. */
"use strict";
(()=>{
  const $=id=>document.getElementById(id);
  const chapters=window.ACADEMY_CHAPTERS,notes=window.AcademyConceptNotes,formulas=window.AcademyFormulaData;
  const course=$("cn-course"),topic=$("cn-topic"),title=$("cn-title"),solution=$("cn-solution"),slider=$("cn-slider");
  const names={class11:"Class 11 Mathematics",class12:"Class 12 Mathematics",jee:"JEE Mathematics"};
  const valid=c=>Object.hasOwn(names,c)&&Array.isArray(chapters?.[c])&&chapters[c].length;
  const el=(tag,text,cls)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;if(cls)node.className=cls;return node;};
  const set=(id,txt)=>{$(id).textContent=txt;};
  const demos={
    sets:{title:"Explore the overlap",intro:"Let |A| = 12 and |B| = 9. Change the number of common elements.",label:"Intersection size",min:0,max:9,start:5,update:k=>[`|A ∩ B| = ${k}; |A ∪ B| = 12 + 9 − ${k} = ${21-k}`,`Only in A: ${12-k} · Only in B: ${9-k}. Each common element is counted once in the union.`]},
    ap:{title:"Explore an arithmetic progression",intro:"Start at 2 and change the common difference d. The first five terms and their sum update.",label:"Common difference d",min:-5,max:8,start:3,update:d=>[`d = ${d}: ${Array.from({length:5},(_,i)=>2+i*d).join(", ")}`,`S₅ = 5[2(2) + 4(${d})]/2 = ${10+10*d}.`]},
    matrix:{title:"Explore the determinant",intro:"Change b in the matrix [[2, b], [2, 4]]. Observe when the matrix becomes singular.",label:"Matrix entry b",min:-5,max:5,start:1,update:b=>[`b = ${b}; det A = 8 − 2(${b}) = ${8-2*b}`,8-2*b===0?"The determinant is zero, so the matrix has no inverse.":"The determinant is nonzero, so the matrix is invertible."]},
    slope:{title:"Explore the derivative",intro:"For f(x) = x², change the x-coordinate a and observe the tangent slope.",label:"x-coordinate a",min:-5,max:5,start:2,update:a=>[`a = ${a}; f(a) = ${a*a}; f′(a) = ${2*a}`,a===0?"The tangent is horizontal at the origin.":a<0?"The tangent has negative slope.":"The tangent has positive slope."]}
  };
  let active=null,answered=false,wasOpen=false,printing=false;
  function demoUpdate(){const demo=demos[active?.demo];if(!demo)return;const v=Math.max(demo.min,Math.min(demo.max,Number(slider.value)));const [result,detail]=demo.update(v);set("cn-demo-output",result);set("cn-demo-detail",detail);}
  function renderCheck(){
    answered=false;const box=$("cn-options");box.replaceChildren();set("cn-feedback","");$("cn-retry").hidden=true;
    active.check.options.forEach((answer,i)=>{
      const btn=el("button",String.fromCharCode(65+i)+". "+answer,"cn-option");btn.type="button";
      btn.addEventListener("click",()=>{
        if(answered)return;answered=true;
        [...box.children].forEach((b,j)=>{b.disabled=true;if(j===active.check.correct)b.classList.add("correct");if(j===i&&i!==active.check.correct)b.classList.add("incorrect");});
        set("cn-feedback",(i===active.check.correct?"Correct! ":"Not quite. Correct answer: "+active.check.options[active.check.correct]+". ")+active.check.explanation);
        $("cn-retry").hidden=false;$("cn-retry").focus();
      });box.append(btn);
    });
  }
  function choose(c,t,write=true,focus=false){
    if(!valid(c))c="class11";if(!valid(c)){ $("cn-error").hidden=false;return;}
    const items=chapters[c];const idx=Math.max(0,items.findIndex(x=>x[0]===t));const item=items[idx],name=item[0];
    course.value=c;topic.replaceChildren(...items.map(x=>{const option=el("option",x[0]);option.value=x[0];return option;}));topic.value=name;
    active=notes?.[c]?.[name];$("cn-content").hidden=!active;$("cn-error").hidden=!!active;if(!active)return;
    set("cn-position",names[c]+" · "+(idx+1)+" of "+items.length);
    title.textContent=name;set("cn-description",item[3]);
    const concepts=$("cn-concepts");concepts.replaceChildren(...active.concepts.map(([label,body])=>{const block=el("div",undefined,"cn-concept");block.append(el("h4",label),el("p",body));return block;}));
    const list=$("cn-formulas");list.replaceChildren();
    const records=formulas?.[c]?.[name]||[["Key result",item[4],"",null]];
    records.forEach(([label,plain,condition,latex])=>{
      const block=el("div",undefined,"cn-formula"),expr=el("p",plain,"cn-expression");block.append(el("strong",label),expr);
      if(condition)block.append(el("p",condition,"cn-small"));
      list.append(block);if(latex&&window.AcademyMath)window.AcademyMath.setText(expr,"\\["+latex+"\\]",plain);
    });
    set("cn-example",item[5]);set("cn-answer",item[6]);solution.open=false;
    set("cn-pitfall",active.pitfall);set("cn-question",active.check.q);renderCheck();
    const demo=demos[active.demo];$("cn-demo").hidden=!demo;
    if(demo){set("cn-demo-title",demo.title);set("cn-demo-intro",demo.intro);set("cn-slider-label",demo.label);slider.min=demo.min;slider.max=demo.max;slider.value=demo.start;demoUpdate();}
    const params=new URLSearchParams({level:c,topic:name});
    $("cn-practice").href="practice.html?"+params;$("cn-resources").href="article.html?"+params;
    $("cn-prev").disabled=idx===0;$("cn-next").disabled=idx===items.length-1;
    if(write){try{history.replaceState(null,"","#"+params);}catch{}}
    if(focus)title.focus();
  }
  function fromHash(){const p=new URLSearchParams(location.hash.slice(1));choose(p.get("level"),p.get("topic"),false);}
  function step(delta){const c=course.value;const items=chapters[c];const n=items.findIndex(x=>x[0]===topic.value)+delta;if(items[n])choose(c,items[n][0],true,true);}
  if(!chapters||!notes||!formulas){$("cn-error").hidden=false;return;}
  course.addEventListener("change",()=>choose(course.value));
  topic.addEventListener("change",()=>choose(course.value,topic.value));
  slider.addEventListener("input",demoUpdate);
  $("cn-retry").addEventListener("click",()=>{renderCheck();$("cn-options").children[0]?.focus();});
  $("cn-prev").addEventListener("click",()=>step(-1));$("cn-next").addEventListener("click",()=>step(1));
  window.addEventListener("beforeprint",()=>{if(!printing){wasOpen=solution.open;printing=true;}solution.open=true;});
  window.addEventListener("afterprint",()=>{if(printing){solution.open=wasOpen;printing=false;}});
  $("cn-print").addEventListener("click",()=>window.print());
  const online=()=>{$("cn-offline").hidden=navigator.onLine;};
  window.addEventListener("online",online);window.addEventListener("offline",online);window.addEventListener("hashchange",fromHash);
  online();fromHash();
})();
