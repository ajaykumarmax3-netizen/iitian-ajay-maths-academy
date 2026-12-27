"use strict";
(() => {
  const E=window.MathLabEngine;
  const $=id=>document.getElementById(id);
  const fields=$("lab-fields"),canvas=$("lab-chart"),ctx=canvas.getContext("2d"),error=$("lab-error");
  const C={blue:"#235caf",gold:"#a66a12",green:"#16765b",red:"#b24539",gray:"#63758a",ink:"#24364a",purple:"#7849bb"};
  const opts=(...a)=>a.map(v=>Array.isArray(v)?v:[v,v]);
  const F=Object.entries(E.functions).map(([id,f])=>[id,f.label]);
  const spec={
    function:{title:"Function plotter",desc:"Enter a function of x, choose an example, and move the evaluation point.",params:[
      {key:"example",label:"Example",options:opts(["custom","Custom expression"],["x^2","Quadratic: x^2"],["x^3-2x","Cubic: x^3-2x"],["sin(x)","Sine"],["cos(x)","Cosine"],["tan(x)","Tangent"],["1/x","Reciprocal"],["sqrt(x)","Square root"],["abs(x)","Absolute value"],["ln(x)","Natural logarithm"],["exp(x)","Exponential"]),value:"x^2"},
      {key:"expr",label:"f(x)",text:true,value:"x^2",help:"Use x, pi, e, + − * / ^, parentheses, sin, cos, tan, sqrt, abs, exp, ln (natural log), log (base 10). Example: 2sin(x)+1."},
      {key:"x",label:"Evaluate at x",min:-8,max:8,step:.1,value:1}]},
    trig:{title:"Trigonometry lab",desc:"Investigate amplitude, frequency, phase shift and vertical shift.",params:[
      {key:"kind",label:"Function",options:opts("sin","cos","tan"),value:"sin"},
      {key:"a",label:"Vertical scale A",min:-3,max:3,step:.25,value:1},
      {key:"b",label:"Frequency B",min:.25,max:3,step:.25,value:1},
      {key:"h",label:"Horizontal shift h",min:-3.2,max:3.2,step:.1,value:0},
      {key:"k",label:"Vertical shift k",min:-3,max:3,step:.25,value:0}]},
    derivative:{title:"Derivative & tangent",desc:"Compare a function with its derivative and the tangent at x₀. Derivatives use exact rules for these selected functions.",params:[
      {key:"kind",label:"Function",options:F,value:"square"},
      {key:"x",label:"Point x₀",min:-3,max:3,step:.1,value:1}]},
    integral:{title:"Definite integration",desc:"Move the integration limits. Green represents positive area; red represents negative contribution before orientation.",params:[
      {key:"kind",label:"Integrand",options:F,value:"square"},
      {key:"a",label:"Lower limit a",min:-3,max:3,step:.1,value:0},
      {key:"b",label:"Upper limit b",min:-3,max:3,step:.1,value:2}]},
    conic:{title:"Conic sections",desc:"Change the size and center (or vertex). The graph uses equal units in both directions.",params:[
      {key:"kind",label:"Conic",options:opts("circle","ellipse","parabola","hyperbola"),value:"ellipse"},
      {key:"a",label:"Horizontal radius a / focal parameter p",min:.5,max:5,step:.25,value:3},
      {key:"b",label:"Vertical radius b (ellipse / hyperbola)",min:.5,max:5,step:.25,value:2},
      {key:"h",label:"Horizontal position h",min:-4,max:4,step:.25,value:0},
      {key:"k",label:"Vertical position k",min:-4,max:4,step:.25,value:0}]},
    complex:{title:"Complex numbers",desc:"Explore a complex number and its conjugate in the Argand plane.",params:[
      {key:"re",label:"Real part a",min:-5,max:5,step:.25,value:3},
      {key:"im",label:"Imaginary part b",min:-5,max:5,step:.25,value:2}]},
    matrix:{title:"Matrix transformations",desc:"Observe how a 2 × 2 matrix maps the basis vectors and the unit square.",params:[
      {key:"a",label:"Entry a (row 1, col 1)",min:-3,max:3,step:.25,value:2},
      {key:"b",label:"Entry b (row 1, col 2)",min:-3,max:3,step:.25,value:1},
      {key:"c",label:"Entry c (row 2, col 1)",min:-3,max:3,step:.25,value:0},
      {key:"d",label:"Entry d (row 2, col 2)",min:-3,max:3,step:.25,value:1}]},
    transform:{title:"Function transformations",desc:"Compare the original graph f(x) with the transformed graph A f(x − h) + k.",params:[
      {key:"kind",label:"Base function",options:opts(["square","x²"],["absolute","|x|"],["sine","sin(x)"],["root","√x"]),value:"square"},
      {key:"a",label:"Vertical scale A",min:-3,max:3,step:.25,value:1},
      {key:"h",label:"Horizontal shift h",min:-5,max:5,step:.25,value:2},
      {key:"k",label:"Vertical shift k",min:-4,max:4,step:.25,value:1}]}
  };
  let mode="function",state={},inputMap={},zoom=1,raf=0;
  const format=v=>Number.isFinite(v)?(Math.abs(v)<1e-10?"0":Number(v.toPrecision(6)).toString()):"Undefined";
  const sign=v=>v>=0?"+ "+format(v):"− "+format(-v);
  const pair=p=>"("+p.map(format).join(", ")+")";
  const elem=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
  function syncControls(){
    if(mode==="conic"){
      const k=state.kind;inputMap.b.row.hidden=k==="circle"||k==="parabola";
      inputMap.a.label.textContent=k==="circle"?"Radius r":k==="parabola"?"Focal parameter p":"Horizontal semi-axis a";
      inputMap.b.label.textContent="Vertical semi-axis b";
    }
  }
  function selectMode(next){
    if(!spec[next])return;mode=next;zoom=1;
    document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
    const data=spec[mode];$("lab-title").textContent=data.title;$("lab-desc").textContent=data.desc;
    fields.replaceChildren();state={};inputMap={};
    for(const p of data.params){
      state[p.key]=p.value;const wrap=elem("div",null,"lab-field"),label=elem("label",p.label);
      const id="lab-control-"+p.key;label.htmlFor=id;
      let input,out;
      if(p.options){
        input=elem("select");for(const [value,name] of p.options){const o=elem("option",name);o.value=value;input.append(o);}
        wrap.append(label,input);
      }else if(p.text){
        input=elem("input");input.type="text";input.maxLength=180;input.spellcheck=false;input.autocomplete="off";wrap.append(label,input);
      }else{
        input=elem("input");input.type="range";input.min=p.min;input.max=p.max;input.step=p.step;
        out=elem("output",format(p.value),"lab-value");out.htmlFor=id;
        const header=elem("div",null,"lab-range-head");header.append(label,out);wrap.append(header,input);
      }
      if(p.help){const help=elem("small",p.help,"lab-help");help.id=id+"-help";input.setAttribute("aria-describedby",help.id);wrap.append(help);}
      input.id=id;input.value=p.value;inputMap[p.key]={input,row:wrap,label,out};fields.append(wrap);
      input.addEventListener("input",()=>{
        state[p.key]=p.text||p.options?input.value:Number(input.value);
        if(out)out.textContent=format(state[p.key]);
        if(mode==="function"&&p.key==="example"&&state.example!=="custom"){
          state.expr=state.example;inputMap.expr.input.value=state.expr;
        }else if(mode==="function"&&p.key==="expr"){
          state.example="custom";inputMap.example.input.value="custom";
        }
        syncControls();schedule();
      });
    }
    syncControls();schedule();
  }
  function schedule(){if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{raf=0;render();});}
  function metric(label,value){return [label,String(value)];}
  function fitSpan(){
    switch(mode){
      case "conic":return Math.max(5,Math.abs(state.h)+state.a+1,Math.abs(state.k)+(state.kind==="circle"?state.a:state.kind==="parabola"?3:state.b)+1);
      case "complex":return Math.max(5,Math.abs(state.re)+1,Math.abs(state.im)+1);
      case "matrix":return Math.max(3,Math.abs(state.a)+Math.abs(state.b)+.75,Math.abs(state.c)+Math.abs(state.d)+.75);
      case "trig":return 4.5;
      case "function":return Math.max(5,Math.abs(state.x)+1);
      case "derivative":return Math.max(4,Math.abs(state.x)+1,Math.min(8,Math.abs(E.functions[state.kind].f(state.x))+1));
      case "integral":return Math.max(4,Math.abs(state.a)+1,Math.abs(state.b)+1,Math.min(8,Math.abs(E.functions[state.kind].f(state.a))+1),Math.min(8,Math.abs(E.functions[state.kind].f(state.b))+1));
      default:return 6;
    }
  }
  function plot(){
    const width=Math.max(160,canvas.clientWidth),height=Math.max(160,canvas.clientHeight),dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.round(width*dpr),h=Math.round(height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const left=40,right=width-15,top=15,bottom=height-30,cx=(left+right)/2,cy=(top+bottom)/2;
    const scale=Math.min(right-left,bottom-top)/(2*fitSpan()*zoom);
    const xmin=(left-cx)/scale,xmax=(right-cx)/scale,ymin=(cy-bottom)/scale,ymax=(cy-top)/scale;
    const P=([x,y])=>[cx+x*scale,cy-y*scale];
    function stroke(points,color,weight=2,dash=[]){if(points.length<2)return;ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.setLineDash(dash);ctx.beginPath();let first=true;for(const p of points){const q=P(p);if(!q.every(Number.isFinite)){first=true;continue;}if(first){ctx.moveTo(...q);first=false;}else ctx.lineTo(...q);}ctx.stroke();ctx.setLineDash([]);}
    function polygon(points,color,strokeColor){if(!points.length)return;ctx.beginPath();points.forEach((p,i)=>ctx[i?"lineTo":"moveTo"](...P(p)));ctx.closePath();if(color){ctx.fillStyle=color;ctx.fill();}if(strokeColor){ctx.strokeStyle=strokeColor;ctx.lineWidth=2;ctx.stroke();}}
    function point(x,y,color,label){if(!Number.isFinite(x)||!Number.isFinite(y))return;const [px,py]=P([x,y]);if(px<left||px>right||py<top||py>bottom)return;ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,5,0,Math.PI*2);ctx.fill();if(label){ctx.font="bold 12px system-ui, sans-serif";ctx.textAlign=px>right-55?"right":"left";ctx.textBaseline=py<top+22?"top":"bottom";ctx.fillText(label,px+(px>right-55?-8:8),py+(py<top+22?8:-7));}}
    function arrow(p1,p2,color){stroke([p1,p2],color,2.4);const a=P(p1),b=P(p2),ang=Math.atan2(b[1]-a[1],b[0]-a[0]);if(Math.hypot(b[0]-a[0],b[1]-a[1])<2)return;ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(...b);ctx.lineTo(b[0]-10*Math.cos(ang-.45),b[1]-10*Math.sin(ang-.45));ctx.lineTo(b[0]-10*Math.cos(ang+.45),b[1]-10*Math.sin(ang+.45));ctx.closePath();ctx.fill();}
    function curve(f,color,weight=2.5,dash=[]){for(const line of E.sample(f,xmin,xmax,Math.max(500,Math.min(1800,Math.ceil(width*2))),ymin,ymax))stroke(line,color,weight,dash);}
    const raw=55/scale,pow=10**Math.floor(Math.log10(raw)),tick=[1,2,5,10].find(v=>v*pow>=raw)*pow;
    ctx.font="11px system-ui, sans-serif";ctx.textBaseline="middle";
    for(let i=Math.ceil(xmin/tick);i<=Math.floor(xmax/tick);i++){const x=i*tick;stroke([[x,ymin],[x,ymax]],"#e4eaf0",1);if(i){ctx.fillStyle=C.gray;ctx.textAlign="center";ctx.fillText(format(x),P([x,0])[0],bottom+13);}}
    for(let i=Math.ceil(ymin/tick);i<=Math.floor(ymax/tick);i++){const y=i*tick;stroke([[xmin,y],[xmax,y]],"#e4eaf0",1);if(i){ctx.fillStyle=C.gray;ctx.textAlign="right";ctx.fillText(format(y),left-5,P([0,y])[1]);}}
    stroke([[xmin,0],[xmax,0]],C.gray,1.5);stroke([[0,ymin],[0,ymax]],C.gray,1.5);
    ctx.fillStyle=C.ink;ctx.textAlign="right";ctx.fillText(mode==="complex"?"Re":"x",right-4,cy-12);ctx.textAlign="left";ctx.fillText(mode==="complex"?"Im":"y",cx+7,top+6);
    ctx.textAlign="right";ctx.fillText("0",cx-5,cy+12);
    ctx.save();ctx.beginPath();ctx.rect(left,top,right-left,bottom-top);ctx.clip();
    return {curve,stroke,polygon,point,arrow,xmin,xmax,ymin,ymax,finish:()=>ctx.restore()};
  }
  function drawArea(g,f,a,b){
    const from=Math.min(a,b),to=Math.max(a,b);if(from===to)return;
    const count=360;
    for(let i=0;i<count;i++){
      const x=from+(to-from)*i/count,t=from+(to-from)*(i+1)/count,y=f(x),z=f(t);
      if(!Number.isFinite(y)||!Number.isFinite(z))continue;
      if(y*z<0){const zero=x+(t-x)*Math.abs(y)/(Math.abs(y)+Math.abs(z));
        g.polygon([[x,0],[x,y],[zero,0]],y>=0?"#84cba69e":"#ef9a9a9e");g.polygon([[zero,0],[t,z],[t,0]],z>=0?"#84cba69e":"#ef9a9a9e");
      }else g.polygon([[x,0],[x,y],[t,z],[t,0]],y+z>=0?"#84cba69e":"#ef9a9a9e");
    }
    g.stroke([[a,0],[a,f(a)]],C.green,1.8,[4,4]);g.stroke([[b,0],[b,f(b)]],C.green,1.8,[4,4]);
  }
  function render(){
    const g=ctx?plot():null;let formula="",legend=[],metrics=[],note="";error.hidden=true;error.textContent="";
    const s=state;
    try {
      switch(mode){
        case "function":{
          const f=E.compile(s.expr),y=f(s.x);
          formula="y = "+s.expr;g?.curve(f,C.blue);g?.point(s.x,y,C.gold,"P");
          legend=[["f(x)",C.blue],["Evaluation point",C.gold]];
          metrics=[metric("x",format(s.x)),metric("f(x)",format(y)),...[-2,-1,0,1,2].map(t=>metric("f("+t+")",format(f(t))))];
          note=Number.isFinite(y)?"The highlighted point gives the function value at the selected x. Values outside the plotting window may not be visible.":"The expression is undefined or non-finite at the selected x.";
          break;
        }
        case "trig":{
          const f=E.trig(s.kind,s.a,s.b,s.h,s.k),T=E.period(s.kind,s.b);
          formula="y = "+format(s.a)+" "+s.kind+"("+format(s.b)+"(x "+sign(-s.h)+")) "+sign(s.k);
          g?.curve(f,C.blue);g?.stroke([[g.xmin,s.k],[g.xmax,s.k]],C.gray,1.5,[5,5]);
          legend=[["Trigonometric graph",C.blue],["Midline",C.gray]];
          metrics=[metric("Amplitude",s.kind==="tan"?"Not defined":format(Math.abs(s.a))),metric("Period of base wave",format(T)+" rad"),metric("Shift h",format(s.h)),metric("Midline y",format(s.k))];
          note=s.a===0?"With A = 0 the graph is constant wherever the base function is defined; it has no fundamental period.":s.kind==="tan"?"Tangent has vertical asymptotes and no finite amplitude. Curves are sampled, so poles are not plotted exactly.":"Increasing B decreases the period; h shifts the graph horizontally and k vertically.";break;
        }
        case "derivative":{
          const f=E.functions[s.kind],t=E.tangent(s.kind,s.x);formula="f(x) = "+f.label;
          g?.curve(f.f,C.blue);g?.curve(f.d,C.green,2,[6,4]);g?.curve(t.f,C.gold,2);g?.point(t.x,t.y,C.gold,"P");
          legend=[["f(x)",C.blue],["f′(x)",C.green],["Tangent",C.gold]];
          metrics=[metric("x₀",format(t.x)),metric("f(x₀)",format(t.y)),metric("Slope f′(x₀)",format(t.slope)),metric("Tangent line","y = "+format(t.y)+" "+sign(t.slope)+"(x "+sign(-t.x)+")")];
          note="The tangent uses y = f(x₀) + f′(x₀)(x − x₀). The dashed green curve shows the derivative function.";break;
        }
        case "integral":{
          const f=E.functions[s.kind],value=E.integral(s.kind,s.a,s.b);formula="∫["+format(s.a)+", "+format(s.b)+"] "+f.label+" dx";
          if(g)drawArea(g,f.f,s.a,s.b);g?.curve(f.f,C.blue);
          legend=[["Integrand",C.blue],["Above x-axis",C.green],["Below x-axis",C.red]];
          metrics=[metric("a",format(s.a)),metric("b",format(s.b)),metric("Signed integral ≈",format(value))];
          note=s.a===s.b?"Equal limits give zero.":s.a>s.b?"Reversing the limits reverses the sign of the integral. The shading still shows the interval between the two limits.":"The integral is F(b) − F(a). Shading represents signed area, not the sum of absolute areas.";break;
        }
        case "conic":{
          const {kind,a,b,h,k}=s,x="(x "+sign(-h)+")²",y="(y "+sign(-k)+")²";
          formula=kind==="circle"?x+" + "+y+" = "+format(a*a):kind==="parabola"?x+" = "+format(4*a)+"(y "+sign(-k)+")":x+"/"+format(a*a)+(kind==="ellipse"?" + ":" − ")+y+"/"+format(b*b)+" = 1";
          for(const p of E.conic(kind,a,b,h,k)){
            let from=p.from,to=p.to;
            if(g&&kind==="parabola"){from=g.xmin-h;to=g.xmax-h;}
            if(g&&kind==="hyperbola"){const bound=Math.max(Math.abs(g.xmin-h),Math.abs(g.xmax-h))/a;to=Math.max(3,Math.acosh(Math.max(1,bound))+0.15);from=-to;}
            const points=Array.from({length:721},(_,i)=>p.f(from+(to-from)*i/720));g?.stroke(points,C.blue,2.5);
          }
          g?.point(h,k,C.gold,kind==="parabola"?"V":"C");
          let focus=[];
          if(kind==="ellipse"){const c=Math.sqrt(Math.abs(a*a-b*b));focus=a>=b?[[h-c,k],[h+c,k]]:[[h,k-c],[h,k+c]];}
          if(kind==="hyperbola"){const c=Math.hypot(a,b);focus=[[h-c,k],[h+c,k]];
            if(g){for(const m of [-b/a,b/a])g.stroke([[g.xmin,k+m*(g.xmin-h)],[g.xmax,k+m*(g.xmax-h)]],C.gray,1.5,[5,5]);}}
          if(kind==="parabola"){focus=[[h,k+a]];g?.stroke([[g.xmin,k-a],[g.xmax,k-a]],C.gray,1.5,[5,5]);}
          focus.forEach((p,i)=>g?.point(...p,C.green,"F"+(i+1)));
          legend=[["Conic",C.blue],[kind==="parabola"?"Vertex":"Center",C.gold],...(focus.length?[["Focus / foci",C.green]]:[]),...(["hyperbola","parabola"].includes(kind)?[[kind==="hyperbola"?"Asymptotes":"Directrix",C.gray]]:[])];
          metrics=[metric(kind==="parabola"?"Vertex":"Center",pair([h,k])),metric(kind==="circle"?"Radius":kind==="parabola"?"p":"a",format(a))];
          if(kind==="ellipse"||kind==="hyperbola")metrics.push(metric("b",format(b)),metric("Eccentricity",format(kind==="ellipse"?Math.sqrt(Math.abs(a*a-b*b))/Math.max(a,b):Math.hypot(a,b)/a)));
          if(kind==="circle")metrics.push(metric("Area",format(Math.PI*a*a)));
          if(focus.length)metrics.push(metric("Focus / foci",focus.map(pair).join("; ")));
          if(kind==="parabola")metrics.push(metric("Directrix","y = "+format(k-a)));
          note="The axes use the same scale. The hyperbola opens horizontally; the parabola opens upward.";break;
        }
        case "complex":{
          const z=E.complex(s.re,s.im);formula="z = "+format(s.re)+" "+sign(s.im)+"i";
          g?.arrow([0,0],[s.re,s.im],C.blue);g?.arrow([0,0],z.conjugate,C.gold);g?.point(s.re,s.im,C.blue,"z");g?.point(...z.conjugate,C.gold,"z̄");
          if(g&&z.angle!==null){const radius=Math.min(z.modulus*.35,1.5),arc=Array.from({length:81},(_,i)=>[radius*Math.cos(z.angle*i/80),radius*Math.sin(z.angle*i/80)]);g.stroke(arc,C.green,2);}
          legend=[["z",C.blue],["Conjugate",C.gold],["Principal argument",C.green]];
          metrics=[metric("|z|",format(z.modulus)),metric("arg(z), radians",z.angle===null?"Undefined":format(z.angle)),metric("arg(z), degrees",z.angle===null?"Undefined":format(z.angle*180/Math.PI)+"°"),metric("Conjugate",format(s.re)+" "+sign(-s.im)+"i")];
          note=z.modulus===0?"At the origin, modulus is zero and argument is undefined.":"Conjugation reflects z across the real axis. The argument is measured from the positive real axis.";break;
        }
        case "matrix":{
          const {a,b,c,d}=s,M=E.matrix(a,b,c,d);formula="A = ["+format(a)+", "+format(b)+"; "+format(c)+", "+format(d)+"]";
          g?.polygon([[0,0],[1,0],[1,1],[0,1]],"#c4d5ea70",C.gray);g?.polygon(M.polygon,"#74a6e953",C.blue);
          const e1=M.apply([1,0]),e2=M.apply([0,1]);g?.arrow([0,0],e1,C.blue);g?.arrow([0,0],e2,C.red);g?.point(...e1,C.blue,"Ae₁");g?.point(...e2,C.red,"Ae₂");
          legend=[["Unit square",C.gray],["Transformed square / Ae₁",C.blue],["Ae₂",C.red]];
          metrics=[metric("det(A)",format(M.det)),metric("Rank",M.rank),metric("Area scale |det(A)|",format(Math.abs(M.det))),metric("Ae₁",pair(e1)),metric("Ae₂",pair(e2)),metric("Orientation",M.rank<2?"Collapsed":M.det>0?"Preserved":"Reversed")];
          note=M.rank<2?"A singular matrix collapses the square to a line or point.":"The columns of A are the images of the two standard basis vectors.";break;
        }
        case "transform":{
          const names={square:"x²",absolute:"|x|",sine:"sin(x)",root:"√x"},f=E.transform(s.kind,s.a,s.h,s.k);
          formula="g(x) = "+format(s.a)+" f(x "+sign(-s.h)+") "+sign(s.k)+"; f(x) = "+names[s.kind];
          g?.curve(E.transform(s.kind,1,0,0),C.gray,2,[5,4]);g?.curve(f,C.blue);
          legend=[["Original f(x)",C.gray],["Transformed g(x)",C.blue]];
          metrics=[metric("Scale A",format(s.a)),metric("Horizontal shift",format(s.h)),metric("Vertical shift",format(s.k)),metric("Reflection",s.a<0?"Across x-axis (before shift)":"No"),metric("g(h)",format(f(s.h)))];
          note=s.kind==="root"?"The transformed square root has domain x ≥ h, including when A is zero.":"Change h to move left/right, k to move up/down, and A to stretch, compress or reflect the graph.";break;
        }
      }
    }catch(e){
      error.hidden=false;error.textContent=e instanceof Error?e.message:"Invalid expression.";
      formula=mode==="function"?"Check the function expression":"Graph unavailable";metrics=[];legend=[];note="Correct the expression to display a graph.";
    }finally{g?.finish();}
    $("lab-formula").textContent=formula;
    const lg=$("lab-legend");lg.replaceChildren();for(const [label,color] of legend){const key=elem("span",null,"lab-key"),swatch=elem("span",null,"lab-swatch");swatch.style.backgroundColor=color;swatch.setAttribute("aria-hidden","true");key.append(swatch,document.createTextNode(label));lg.append(key);}
    const dt=$("lab-metrics");dt.replaceChildren();for(const [label,value] of metrics){const card=elem("div");card.append(elem("dt",label),elem("dd",value));dt.append(card);}
    if(!ctx)note+=" Canvas is not available; numerical results are still shown.";
    if($("lab-note").textContent!==note)$("lab-note").textContent=note;
    canvas.setAttribute("aria-label",formula+". "+metrics.map(([k,v])=>k+": "+v).join("; ")+". "+note);
    $("lab-zoom-in").disabled=zoom<=.25;$("lab-zoom-out").disabled=zoom>=4;
  }
  document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>selectMode(b.dataset.mode)));
  $("lab-reset").addEventListener("click",()=>selectMode(mode));
  $("lab-zoom-in").addEventListener("click",()=>{zoom=Math.max(.25,zoom/1.35);schedule();});
  $("lab-zoom-out").addEventListener("click",()=>{zoom=Math.min(4,zoom*1.35);schedule();});
  $("lab-view-reset").addEventListener("click",()=>{zoom=1;schedule();});
  if("ResizeObserver" in window)new ResizeObserver(schedule).observe(canvas);else window.addEventListener("resize",schedule);
  selectMode(mode);
})();
