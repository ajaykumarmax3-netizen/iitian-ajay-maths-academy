/* Original, dependency-free numerical tools for the academy. No eval or network. */
"use strict";
(function (root) {
  const fn = Object.freeze({sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,
    sqrt:Math.sqrt,abs:Math.abs,exp:Math.exp,ln:Math.log,log:Math.log10, floor:Math.floor,ceil:Math.ceil});
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  function compile(source) {
    const s=String(source).trim().toLowerCase().replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/π/g,"pi");
    if (!s||s.length>180) throw Error("Enter a function of at most 180 characters.");
    const raw=[];let i=0;
    while(i<s.length){
      if(/\s/.test(s[i])){i++;continue;}
      const m=s.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|^[a-z]+|^[+\-*/^()]/);
      if(!m)throw Error("Unsupported character: "+s[i]);
      const v=m[0];raw.push(v);i+=v.length;
      if(raw.length>100)throw Error("Expression is too long.");
    }
    // Permit 2x, 2(x+1), x(x+1), (x+1)(x-1), and 2sin(x).
    const tokens=[];
    const num=t=>/^\d|^\./.test(t||"");
    const constant=t=>["x","pi","e"].includes(t);
    for(const t of raw){
      const p=tokens.at(-1);
      if((num(p)||constant(p)||p===")")&&(constant(t)||own(fn,t)||t==="("||(p===")"&&num(t))))tokens.push("*");
      tokens.push(t);
    }
    let at=0, depth=0;
    const take=t=>tokens[at]===t?(at++,true):false;
    const expect=t=>{if(!take(t))throw Error("Expected "+t+".");};
    const guard=f=>{if(++depth>80)throw Error("Expression nesting is too deep.");try{return f();}finally{depth--;}};
    function atom(){
      const t=tokens[at++];
      if(t==="("){const a=guard(sum);expect(")");return a;}
      if(num(t)){const v=Number(t);if(!Number.isFinite(v))throw Error("Number is too large.");return ()=>v;}
      if(t==="x")return x=>x;
      if(t==="pi")return ()=>Math.PI;
      if(t==="e")return ()=>Math.E;
      if(own(fn,t)){expect("(");const a=guard(sum);expect(")");const f=fn[t];return x=>f(a(x));}
      throw Error("Use x, a number, or a supported function. Check your parentheses.");
    }
    function power(){const a=atom();if(take("^")){const b=guard(unary);return x=>Math.pow(a(x),b(x));}return a;}
    function unary(){if(take("+"))return guard(unary);if(take("-")){const a=guard(unary);return x=>-a(x);}return power();}
    function product(){let a=unary();while(tokens[at]==="*"||tokens[at]==="/"){const op=tokens[at++],l=a,r=unary();a=op==="*"?x=>l(x)*r(x):x=>l(x)/r(x);}return a;}
    function sum(){let a=product();while(tokens[at]==="+"||tokens[at]==="-"){const op=tokens[at++],l=a,r=product();a=op==="+"?x=>l(x)+r(x):x=>l(x)-r(x);}return a;}
    const f=sum();if(at!==tokens.length)throw Error("Unexpected "+tokens[at]+". Add an operator where needed.");
    return x=>{const y=f(x);return Number.isFinite(y)?y:NaN;};
  }
  const functions=Object.freeze({
    square:{label:"x²",f:x=>x*x,d:x=>2*x,F:x=>x*x*x/3},
    cubic:{label:"x³ − 2x",f:x=>x*x*x-2*x,d:x=>3*x*x-2,F:x=>x**4/4-x*x},
    sine:{label:"sin(x)",f:Math.sin,d:Math.cos,F:x=>-Math.cos(x)},
    cosine:{label:"cos(x)",f:Math.cos,d:x=>-Math.sin(x),F:Math.sin},
    exponential:{label:"eˣ",f:Math.exp,d:Math.exp,F:Math.exp},
    line:{label:"x",f:x=>x,d:()=>1,F:x=>x*x/2}
  });
  function tangent(key,x){const p=functions[key],y=p.f(x),slope=p.d(x);return {x,y,slope,f:t=>y+slope*(t-x)};}
  function integral(key,a,b){const p=functions[key];return p.F(b)-p.F(a);}
  function trig(kind,a,b,h,k){return x=>a*Math[kind](b*(x-h))+k;}
  function period(kind,b){return b===0?null:(kind==="tan"?Math.PI:2*Math.PI)/Math.abs(b);}
  function transform(kind,a,h,k){const map={square:x=>x*x,absolute:Math.abs,sine:Math.sin,root:Math.sqrt};return x=>a*map[kind](x-h)+k;}
  function conic(kind,a,b,h,k){
    if(kind==="circle"||kind==="ellipse")return [{from:0,to:2*Math.PI,f:t=>[h+a*Math.cos(t),k+(kind==="circle"?a:b)*Math.sin(t)]}];
    if(kind==="parabola")return [{from:-12,to:12,f:t=>[h+t,k+t*t/(4*a)]}];
    return [-1,1].map(sign=>({from:-3,to:3,f:t=>[h+sign*a*Math.cosh(t),k+b*Math.sinh(t)]}));
  }
  function complex(re,im){return {modulus:Math.hypot(re,im),angle:re===0&&im===0?null:Math.atan2(im,re),conjugate:[re,-im]};}
  function matrix(a,b,c,d){
    const apply=([x,y])=>[a*x+b*y,c*x+d*y],det=a*d-b*c;
    const rank=Math.abs(det)>1e-10?2:[a,b,c,d].some(v=>Math.abs(v)>1e-10)?1:0;
    return {apply,det,rank,polygon:[[0,0],[1,0],[1,1],[0,1]].map(apply)};
  }
  // Cut sampled lines at undefined values and possible asymptotes. Values far
  // outside the plot are discarded; a discontinuity is never joined blindly.
  function sample(f,from,to,steps,yMin,yMax){
    const lines=[];let line=[],previous=null;const height=yMax-yMin;
    const flush=()=>{if(line.length>1)lines.push(line);line=[];previous=null;};
    for(let i=0;i<=steps;i++){
      const x=from+(to-from)*i/steps,y=f(x);
      if(!Number.isFinite(y)||y<yMin-height*3||y>yMax+height*3){flush();continue;}
      if(previous&&Math.abs(y-previous[1])>height*.6)flush();
      const point=[x,y];line.push(point);previous=point;
    }
    flush();return lines;
  }
  root.MathLabEngine=Object.freeze({compile,functions,tangent,integral,trig,period,transform,conic,complex,matrix,sample});
})(typeof window==="object"?window:globalThis);
