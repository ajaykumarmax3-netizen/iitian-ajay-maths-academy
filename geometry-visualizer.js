"use strict";
(()=>{
  const two={
    union:["A ∪ B","In A or B (including their overlap).",(a,b)=>a||b],
    intersection:["A ∩ B","In both A and B.",(a,b)=>a&&b],
    difference:["A ∖ B","In A but not in B.",(a,b)=>a&&!b],
    reverse:["B ∖ A","In B but not in A.",(a,b)=>b&&!a],
    complement:["Aᶜ","Everything in U outside A.",a=>!a],
    symmetric:["A △ B","In exactly one of A and B.",(a,b)=>a!==b],
    demorgan1:["(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ","Outside both A and B. Both sides describe the same shaded region.",(a,b)=>!a&&!b],
    demorgan2:["(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ","Everything except the common overlap.",(a,b)=>!a||!b]
  };
  const three={
    union:["A ∪ B ∪ C","In at least one set.",(a,b,c)=>a||b||c],
    intersection:["A ∩ B ∩ C","In all three sets.",(a,b,c)=>a&&b&&c],
    exactlyOne:["Exactly one set","In precisely one of A, B and C.",(a,b,c)=>Number(a)+Number(b)+Number(c)===1],
    exactlyTwo:["Exactly two sets","In precisely two sets, excluding the central triple intersection.",(a,b,c)=>Number(a)+Number(b)+Number(c)===2],
    atLeastTwo:["(A ∩ B) ∪ (B ∩ C) ∪ (C ∩ A)","In two or three sets.",(a,b,c)=>Number(a)+Number(b)+Number(c)>=2],
    demorgan:["(A ∪ B ∪ C)ᶜ","Outside all three sets.",(a,b,c)=>!a&&!b&&!c]
  };
  const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function triangle(a,b,c){const area=Math.abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))/2;return {area,perimeter:length(a,b)+length(b,c)+length(c,a),sides:[length(a,b),length(b,c),length(c,a)]}}
  const circle=r=>({area:Math.PI*r*r,circumference:2*Math.PI*r});
  const line=(m,b,x)=>m*x+b;
  window.AcademyGeometry={two,three,triangle,circle,line};
  const $=id=>document.getElementById(id),canvas=$("gv-canvas");if(!canvas)return;
  const ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height;let mode="venn";
  const defaults={venn:{count:2,op:"union"},triangle:{ax:-4,ay:-2,bx:4,by:-2,cx:0,cy:4},circle:{h:0,k:0,r:3},line:{m:1,b:1}};
  let state=JSON.parse(JSON.stringify(defaults));
  const controls=$("gv-controls"),result=$("gv-result"),expr=$("gv-expression");
  const fmt=n=>Number(n.toFixed(3)).toString();
  function text(x,y,s,color="#17344d",size=19){ctx.fillStyle=color;ctx.font="600 "+size+"px system-ui,sans-serif";ctx.fillText(s,x,y)}
  function path(points,color,width=2,close=false,fill=null){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
  function clear(){ctx.fillStyle="#fff";ctx.fillRect(0,0,W,H)}
  function setExplanation(title,formula,description){$("gv-figure-title").textContent=title;expr.textContent=formula;result.textContent=description;canvas.setAttribute("aria-label",title+": "+formula)}
  function venn(){
    const d=state.venn,sets=d.count===2?two:three,op=sets[d.op]||sets.union;
    const circles=d.count===2?[[292,222,139],[428,222,139]]:[[294,170,114],[426,170,114],[360,273,114]];
    const image=ctx.createImageData(W,H),data=image.data;
    const border=[25,25,W-25,H-25];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const inside=x>=border[0]&&x<=border[2]&&y>=border[1]&&y<=border[3];
      let shaded=false;if(inside){const contains=c=>(x-c[0])**2+(y-c[1])**2<=c[2]*c[2];shaded=!!op[2](contains(circles[0]),contains(circles[1]),circles.length===3&&contains(circles[2]))}
      const i=(y*W+x)*4;data[i]=shaded?234:255;data[i+1]=shaded?195:255;data[i+2]=shaded?112:255;data[i+3]=255;
    }
    ctx.putImageData(image,0,0);ctx.strokeStyle="#61748a";ctx.lineWidth=2;ctx.strokeRect(border[0],border[1],border[2]-border[0],border[3]-border[1]);text(35,48,"U");
    circles.forEach(([x,y,r],i)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=["#275b92","#216a60","#963c59"][i];ctx.lineWidth=3;ctx.stroke();const positions=d.count===2?[[217,218],[490,218]]:[[221,146],[478,146],[349,352]];text(...positions[i],"ABC"[i],["#275b92","#216a60","#963c59"][i],24)});
    setExplanation("Venn diagram",op[0],op[1]+" Gold = selected region. U denotes the universal set.");
  }
  const scale=27,cx=W/2,cy=H/2;
  const point=(x,y)=>[cx+x*scale,cy-y*scale];
  function grid(){
    clear();for(let x=-12;x<=12;x++)path([point(x,-7),point(x,7)],x===0?"#677688":"#e5eaf0",x===0?2:1);
    for(let y=-7;y<=7;y++)path([point(-12,y),point(12,y)],y===0?"#677688":"#e5eaf0",y===0?2:1);
    for(let i=-10;i<=10;i+=2)if(i)text(...point(i,-0.65),String(i),"#53677c",12);
    for(let i=-6;i<=6;i+=2)if(i)text(...point(.22,i),String(i),"#53677c",12);
    text(...point(.2,-.65),"0","#53677c",12);text(W-26,cy-9,"x");text(cx+8,24,"y");
  }
  function dot(x,y,label,color="#173e68"){const p=point(x,y);ctx.beginPath();ctx.arc(...p,5,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();text(p[0]+8,p[1]-10,label,color,16)}
  function geometry(){
    const d=state[mode];grid();
    if(mode==="triangle"){
      const a={x:d.ax,y:d.ay},b={x:d.bx,y:d.by},c={x:d.cx,y:d.cy},v=triangle(a,b,c);
      path([point(a.x,a.y),point(b.x,b.y),point(c.x,c.y)],"#1d608b",3,true,"#d9e9f4");
      dot(a.x,a.y,"A");dot(b.x,b.y,"B");dot(c.x,c.y,"C");
      setExplanation("Triangle","Area = ½ |(B − A) × (C − A)|","A ("+a.x+", "+a.y+"), B ("+b.x+", "+b.y+"), C ("+c.x+", "+c.y+")\nArea: "+fmt(v.area)+" square units · Perimeter: "+fmt(v.perimeter)+" units\nAB = "+fmt(v.sides[0])+", BC = "+fmt(v.sides[1])+", CA = "+fmt(v.sides[2])+(v.area===0?"\nDegenerate triangle: the three points are collinear or coincide.":""));
    }else if(mode==="circle"){
      const p=point(d.h,d.k);ctx.beginPath();ctx.arc(...p,d.r*scale,0,2*Math.PI);ctx.fillStyle="#def0e9";ctx.fill();ctx.strokeStyle="#216a60";ctx.lineWidth=3;ctx.stroke();
      path([p,point(d.h+d.r,d.k)],"#216a60",2);dot(d.h,d.k,"Center");dot(d.h+d.r,d.k,"r");const v=circle(d.r);
      setExplanation("Circle","(x − h)² + (y − k)² = r²","Center: ("+d.h+", "+d.k+") · Radius: "+d.r+"\nArea = πr² = "+fmt(v.area)+" square units\nCircumference = 2πr = "+fmt(v.circumference)+" units");
    }else{
      ctx.save();ctx.beginPath();ctx.rect(36,22,W-72,H-44);ctx.clip();path([point(-12,line(d.m,d.b,-12)),point(12,line(d.m,d.b,12))],"#275b92",3);ctx.restore();dot(0,d.b,"(0, "+d.b+")");const xint=d.m===0?null:-d.b/d.m;
      if(xint!==null&&Math.abs(xint)<=11)dot(xint,0,"x-intercept","#963c59");
      setExplanation("Straight line","y = "+fmt(d.m)+"x "+(d.b>=0?"+ ":"− ")+fmt(Math.abs(d.b)),"Slope m = "+d.m+" · y-intercept = "+d.b+"\nInclination: "+fmt((Math.atan(d.m)*180/Math.PI+180)%180)+"°\n"+(xint===null?(d.b===0?"Every point on the x-axis is an intercept.":"No x-intercept (horizontal line)."):"x-intercept = "+fmt(xint)));
    }
  }
  function draw(){if(!ctx){result.textContent="Canvas is not available in this browser.";return}mode==="venn"?venn():geometry()}
  function select(label,value,options,onChange){const wrap=document.createElement("div"),lab=document.createElement("label"),sel=document.createElement("select");wrap.className="gv-control";lab.textContent=label;for(const [val,name] of options){const o=document.createElement("option");o.value=val;o.textContent=name;sel.append(o)}sel.value=String(value);sel.onchange=()=>onChange(sel.value);lab.append(sel);wrap.append(lab);controls.append(wrap)}
  function slider(key,label,min,max,step){const d=state[mode],wrap=document.createElement("div"),lab=document.createElement("label"),inp=document.createElement("input"),out=document.createElement("output");wrap.className="gv-control";inp.id="gv-"+key;inp.type="range";inp.min=min;inp.max=max;inp.step=step;inp.value=d[key];lab.htmlFor=inp.id;lab.textContent=label;out.htmlFor=inp.id;out.textContent=d[key];lab.append(out);inp.oninput=()=>{d[key]=Number(inp.value);out.textContent=inp.value;draw()};wrap.append(lab,inp);controls.append(wrap)}
  function render(){
    controls.replaceChildren();$("gv-control-title").textContent={venn:"Set operations",triangle:"Triangle vertices",circle:"Circle parameters",line:"Line parameters"}[mode];
    if(mode==="venn"){
      const d=state.venn;select("Number of sets",d.count,[[2,"Two sets"],[3,"Three sets"]],v=>{d.count=Number(v);d.op="union";render()});
      select("Operation",d.op,Object.entries(d.count===2?two:three).map(([k,v])=>[k,v[0]]),v=>{d.op=v;draw()});
    }else if(mode==="triangle"){for(const name of ["a","b","c"]){slider(name+"x",name.toUpperCase()+" — x",-10,10,.5);slider(name+"y",name.toUpperCase()+" — y",-6,6,.5)}}
    else if(mode==="circle"){slider("h","Center h",-5,5,.5);slider("k","Center k",-2,2,.5);slider("r","Radius",.5,5,.5);}
    else{slider("m","Slope m",-5,5,.25);slider("b","Intercept b",-6,6,.5)}
    document.querySelectorAll("[data-mode]").forEach(b=>{const selected=b.dataset.mode===mode;b.setAttribute("aria-pressed",String(selected));b.classList.toggle("navy",selected);b.classList.toggle("outline",!selected)});
    draw();
  }
  document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;render()});$("gv-reset").onclick=()=>{state[mode]={...defaults[mode]};render()};render();
})();
