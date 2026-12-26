/* Academy offline mathematics engine. No eval, network, or storage. */
(function(root){
"use strict";
const fail=m=>{throw new Error(m);};
const abs=n=>n<0n?-n:n;
function gcd(a,b){a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n;}
function R(n,d=1n){if(!d)fail("Division by zero is undefined.");if(d<0n){n=-n;d=-d;}const g=gcd(n,d);n/=g;d/=g;if(abs(n).toString().length>120||d.toString().length>120)fail("Exact result is too large for this tool.");return {n,d};}
const Z=R(0n),O=R(1n),neg=a=>R(-a.n,a.d),add=(a,b)=>R(a.n*b.d+b.n*a.d,a.d*b.d),sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>R(a.n*b.n,a.d*b.d),div=(a,b)=>R(a.n*b.d,a.d*b.n),rs=a=>a.d===1n?String(a.n):a.n+"/"+a.d,num=a=>Number(a.n)/Number(a.d);
function decimal(s){const [i,f=""]=s.split(".");if(i.length+f.length>12)fail("Use numbers with at most 12 digits.");return R(BigInt((i||"0")+f),10n**BigInt(f.length));}
function norm(s){return String(s).trim().toLowerCase().replace(/\u2212|–/g,"-").replace(/×|·/g,"*").replace(/÷/g,"/").replace(/π/g,"pi").replace(/√\s*\(/g,"sqrt(").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>"^"+Array.from(m,c=>"⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c)).join("")).replace(/\*\*/g,"^");}
const functions=new Set(["sin","cos","tan","exp","ln","log10","sqrt","abs"]);
function parse(input){
 const s=norm(input);if(!s||s.length>180)fail("Enter an expression of 1–180 characters.");
 const ts=[];let i=0;
 while(i<s.length){if(/\s/.test(s[i])){i++;continue;}const m=/^(?:\d+(?:\.\d*)?|\.\d+|[a-z][a-z0-9]*|[+\-*/^()])/.exec(s.slice(i));if(!m)fail("Unsupported symbol. Use arithmetic, parentheses, x and the listed functions.");let t=m[0]; // x2 is not x^2; require explicit power.
 if(/^[a-z]/.test(t)&&!functions.has(t)&&!["x","pi","e"].includes(t))fail("Unknown name: "+t+". Use x and the listed functions.");
 ts.push(t);i+=t.length;if(ts.length>100)fail("Expression is too long.");}
 let p=0;const number=t=>!!t&&/^(?:\d|\.)/.test(t),peek=()=>ts[p],take=()=>ts[p++],node=(op,a,b)=>({op,a,b});
 function primary(){const t=take();if(number(t))return {op:"n",v:decimal(t)};if(t==="x"||t==="pi"||t==="e")return {op:t};if(t==="("){const a=sum();if(take()!==")")fail("Missing closing parenthesis.");return a;}if(functions.has(t)){if(take()!=="(")fail("Use "+t+"(expression).");const a=sum();if(take()!==")")fail("Missing closing parenthesis.");return node(t,a);}fail("Expected a number, x, or parentheses.");}
 function power(){let a=primary();if(peek()==="^"){take();a=node("^",a,unary());}return a;}
 function unary(){if(peek()==="+"){take();return unary();}if(peek()==="-"){take();return node("neg",unary());}return power();}
 function product(){let a=unary();while(true){const t=peek();if(t==="*"||t==="/"){take();a=node(t,a,unary());}else if(t==="("||t==="x"||t==="pi"||t==="e"||functions.has(t)){a=node("*",a,unary());}else break;}return a;}
 function sum(){let a=product();while(peek()==="+"||peek()==="-"){const t=take();a=node(t,a,product());}return a;}
 const a=sum();if(p!==ts.length)fail("Unexpected input. Use * between numbers and check parentheses.");return a;
}
const fmtNum=n=>{if(!Number.isFinite(n))fail("Result is outside the real, finite range.");return String(Number(n.toPrecision(12)));};
function numeric(a,steps){
 if(a.op==="n")return num(a.v);if(a.op==="pi")return Math.PI;if(a.op==="e")return Math.E;if(a.op==="x")fail("Calculator accepts numbers only. Choose equation or calculus for x.");
 const x=numeric(a.a,steps),y=a.b?numeric(a.b,steps):0;let v,rule;
 switch(a.op){case "+":v=x+y;break;case "-":v=x-y;break;case "*":v=x*y;break;case "/":if(y===0)fail("Division by zero is undefined.");v=x/y;break;case "^":if(x===0&&y===0)fail("0^0 is not evaluated.");v=x**y;break;case "neg":v=-x;break;case "ln":v=Math.log(x);break;case "log10":v=Math.log10(x);break;case "tan":if(Math.abs(Math.cos(x))<1e-14)fail("tan is undefined or too close to a pole.");v=Math.tan(x);break;default:v=Math[a.op](x);}
 if(!Number.isFinite(v))fail("The expression is not a finite real number.");
 rule=a.b?fmtNum(x)+" "+a.op+" "+fmtNum(y):a.op==="neg"?"-("+fmtNum(x)+")":a.op+"("+fmtNum(x)+")";
 steps.push(rule+" ≈ "+fmtNum(v));return v;
}
const trim=p=>{while(p.length>1&&!p[p.length-1].n)p.pop();return p;};
const plus=(a,b)=>trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>add(a[i]||Z,b[i]||Z)));
const scale=(a,c)=>trim(a.map(x=>mul(x,c)));
function times(a,b){if(a.length+b.length-2>12)fail("Polynomial degree must be at most 12.");const r=Array(a.length+b.length-1).fill(Z);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)r[i+j]=add(r[i+j],mul(a[i],b[j]));return trim(r);}
function poly(a){switch(a.op){case "n":return[a.v];case "x":return[Z,O];case "neg":return scale(poly(a.a),neg(O));case "+":return plus(poly(a.a),poly(a.b));case "-":return plus(poly(a.a),scale(poly(a.b),neg(O)));case "*":return times(poly(a.a),poly(a.b));case "/":{const b=poly(a.b);if(b.length!==1)fail("Polynomial division requires a nonzero constant denominator.");return scale(poly(a.a),div(O,b[0]));}case "^":{const b=poly(a.b),p=poly(a.a);if(b.length!==1||b[0].d!==1n||b[0].n<0n||b[0].n>12n)fail("Use integer polynomial powers from 0 to 12.");if(!b[0].n&&p.length===1&&!p[0].n)fail("0^0 is not evaluated.");let r=[O];for(let k=0;k<Number(b[0].n);k++)r=times(r,p);return r;}default:fail("This mode uses polynomials with rational coefficients.");}}
function fmtPoly(p){const t=[];for(let i=p.length-1;i>=0;i--){const c=p[i];if(!c.n)continue;const a=R(abs(c.n),c.d),v=i?(a.n===a.d?"":(a.d===1n?rs(a):"("+rs(a)+")")+"*")+"x"+(i===1?"":"^"+i):rs(a);t.push((t.length?(c.n<0n?" - ":" + "):(c.n<0n?"-":""))+v);}return t.join("")||"0";}
function isqrt(n){if(n<0n)return null;let x=n,y=(x+1n)/2n;while(y<x){x=y;y=(x+n/x)/2n;}return x*x===n?x:null;}
function squareRoot(r){if(r.n<0n)return null;const n=isqrt(r.n),d=isqrt(r.d);return n===null||d===null?null:R(n,d);}
function equation(input){const eq=norm(input).split("=");if(eq.length!==2)fail("Enter both sides of an equation, such as 2x + 3 = 7.");const p=plus(poly(parse(eq[0])),scale(poly(parse(eq[1])),neg(O))),steps=["Move everything to the left and simplify: "+fmtPoly(p)+" = 0."];
 if(p.length===1)return {answer:p[0].n?"No solution":"All real numbers",steps:[...steps,p[0].n?"A nonzero constant cannot equal zero.":"The two polynomials are identical."]};
 if(p.length===2){const [b,a]=p;steps.push("Isolate x: ("+rs(a)+")x = "+rs(neg(b))+".","Divide by "+rs(a)+".");return {answer:"x = "+rs(div(neg(b),a)),steps};}
 if(p.length!==3)fail("Equation solving supports degree 1 or 2 after simplification.");
 const [c,b,a]=p,D=sub(mul(b,b),mul(R(4n),mul(a,c))),den=mul(R(2n),a),mid=div(neg(b),den),sr=squareRoot(D.n<0n?neg(D):D);
 steps.push("a = "+rs(a)+", b = "+rs(b)+", c = "+rs(c)+".","Discriminant D = b^2 − 4ac = "+rs(D)+".","Quadratic formula: x = (−b ± sqrt(D))/(2a).");
 let answer;
 if(D.n===0n){answer="x = "+rs(mid)+" (repeated root)";steps.push("D = 0, so both roots coincide.");}
 else if(D.n>0n&&sr){answer="x = "+rs(div(add(neg(b),sr),den))+" or "+rs(div(sub(neg(b),sr),den));steps.push("D is positive; evaluate both real roots exactly.");}
 else if(D.n>0n){answer="x = ("+rs(neg(b))+" ± sqrt("+rs(D)+")) / ("+rs(den)+")";steps.push("D > 0; these are two distinct real roots (exact form).");}
 else{const posDen=R(abs(den.n),den.d);const im=sr?rs(div(sr,posDen)):"sqrt("+rs(neg(D))+") / ("+rs(posDen)+")";answer="x = "+rs(mid)+" ± i*("+im+")";steps.push("D < 0; no real roots. The roots are a complex conjugate pair.");}
 return {answer,steps};
}
function calculus(input,integrate){
 const tree=parse(input),terms=[],notes=new Set();
 let total=[Z];
 // Flatten sums, extract rational constant factors, and handle polynomial or standard affine function terms.
 function collect(a,f=O){
 if(!f.n)return;
 if(a.op==="+"){collect(a.a,f);collect(a.b,f);return;}if(a.op==="-"){collect(a.a,f);collect(a.b,neg(f));return;}if(a.op==="neg"){collect(a.a,neg(f));return;}
 let p;try{p=poly(a);}catch(e){p=null;}
 if(p){p=scale(p,f);const r=integrate?[Z,...p.map((c,i)=>div(c,R(BigInt(i+1))))]:p.length===1?[Z]:p.slice(1).map((c,i)=>mul(c,R(BigInt(i+1))));total=plus(total,trim(r));terms.push({answer:"0",step:(integrate?"Integrate ":"Differentiate ")+fmtPoly(p)+" using the power and sum rules: "+fmtPoly(r)+"."});return;}
 function constant(a){try{const p=poly(a);return p.length===1?p[0]:null;}catch{return null;}}
 if(a.op==="*"){const l=constant(a.a),r=constant(a.b);if(l&&l.n){collect(a.b,mul(f,l));return;}if(r&&r.n){collect(a.a,mul(f,r));return;}}
 if(a.op==="/"){const c=constant(a.b);if(c&&c.n){collect(a.a,div(f,c));return;}}
 // Reciprocal of a nonconstant affine function (integration only).
 if(integrate&&a.op==="/"){const c=constant(a.a);const p=poly(a.b);if(c&&p.length===2){const u=fmtPoly(p);notes.add("Antiderivative applies on intervals where "+u+" ≠ 0.");terms.push({answer:rs(div(mul(f,c),p[1]))+"*ln|"+u+"|",step:"Substitute u = "+u+"; du/dx = "+rs(p[1])+". Use ∫ du/u = ln|u| + C."});return;}}
 if(!["sin","cos","exp","ln","tan"].includes(a.op))fail("Use polynomials, sin(ax+b), cos(ax+b), exp(ax+b), ln(ax+b) or tan(ax+b), with rational constant factors. Integration does not support ln or tan in this version.");
 const u=poly(a.a);if(u.length!==2)fail("Standard functions require an affine argument ax+b with a ≠ 0.");const k=u[1],s=fmtPoly(u);let answer,rule;
 if(integrate){if(a.op==="sin"){answer=rs(div(neg(f),k))+"*cos("+s+")";rule="∫ sin(u) du = −cos(u)";}else if(a.op==="cos"){answer=rs(div(f,k))+"*sin("+s+")";rule="∫ cos(u) du = sin(u)";}else if(a.op==="exp"){answer=rs(div(f,k))+"*exp("+s+")";rule="∫ exp(u) du = exp(u)";}else fail("Integration of ln or tan is not supported. Try a polynomial, sin, cos, exp or a constant divided by ax+b.");}
 else{const c=mul(f,k);if(a.op==="sin"){answer=rs(c)+"*cos("+s+")";rule="d(sin u)/du = cos u";}else if(a.op==="cos"){answer=rs(neg(c))+"*sin("+s+")";rule="d(cos u)/du = −sin u";}else if(a.op==="exp"){answer=rs(c)+"*exp("+s+")";rule="d(exp u)/du = exp u";}else if(a.op==="ln"){answer="("+rs(c)+")/("+s+")";rule="d(ln u)/du = 1/u";notes.add("Domain: "+s+" > 0.");}else{answer=rs(c)+"/(cos("+s+"))^2";rule="d(tan u)/du = sec^2 u";notes.add("Domain: cos("+s+") ≠ 0.");}}
 terms.push({answer,step:(integrate?"Substitution":"Chain rule")+": u = "+s+", du/dx = "+rs(k)+". "+rule+"."});
 }
 collect(tree);const answer=[fmtPoly(total),...terms.map(t=>t.answer)].filter(s=>s!=="0").join(" + ").replace(/ \+ -/g," - ")||"0";
 return {answer:answer+(integrate?" + C":""),steps:[...terms.map(t=>t.step),integrate?"Add the antiderivatives and a constant C.":"Add the derivatives of each term.",...notes]};
}
function count(input,perm){const s=norm(input).split(",").map(x=>x.trim());if(s.length!==2||s.some(x=>!/^\d{1,3}$/.test(x)))fail("Enter n, r, for example 10, 3.");const [n,r]=s.map(Number);if(n>500||r>n)fail("Use integers 0 ≤ r ≤ n ≤ 500.");let top=1n,bottom=1n;for(let i=0;i<r;i++){top*=BigInt(n-i);bottom*=BigInt(i+1);}const result=perm?top:top/bottom;return {answer:String(result),steps:[perm?"Order matters: nPr = n!/(n−r)!.":"Order does not matter: nCr = n!/[r!(n−r)!].","n = "+n+", r = "+r+".","n!/(n−r)! = "+top+".",perm?"The product gives the permutation count.":"Divide by r! = "+bottom+"."]};}
function determinant(input){const rows=norm(input).split(";").map(row=>row.split(",").map(s=>{const p=poly(parse(s));if(p.length!==1)fail("Enter numeric rational entries.");return p[0];}));const n=rows.length;if(![2,3].includes(n)||rows.some(r=>r.length!==n))fail("Enter a square 2×2 or 3×3 matrix, with commas between entries and semicolons between rows.");const d2=(a,b,c,d)=>sub(mul(a,d),mul(b,c));if(n===2){const [[a,b],[c,d]]=rows;return {answer:rs(d2(a,b,c,d)),steps:["det(A) = ad − bc.","= ("+rs(a)+")("+rs(d)+") − ("+rs(b)+")("+rs(c)+")."]};}const [[a,b,c],[d,e,f],[g,h,i]]=rows, minors=[d2(e,f,h,i),d2(d,f,g,i),d2(d,e,g,h)];return {answer:rs(add(sub(mul(a,minors[0]),mul(b,minors[1])),mul(c,minors[2]))),steps:["Expand along the first row: det(A) = a(ei−fh) − b(di−fg) + c(dh−eg).","The three minors are "+minors.map(rs).join(", ")+".","= ("+rs(a)+")("+rs(minors[0])+") − ("+rs(b)+")("+rs(minors[1])+") + ("+rs(c)+")("+rs(minors[2])+")."]};}
function exactNumeric(a,steps){
 if(a.op==="n")return a.v;
 if(!["neg","+","-","*","/","^"].includes(a.op))fail("Not an exact rational expression.");
 const x=exactNumeric(a.a,steps),y=a.b?exactNumeric(a.b,steps):null;let v;
 switch(a.op){case "+":v=add(x,y);break;case "-":v=sub(x,y);break;case "*":v=mul(x,y);break;case "/":v=div(x,y);break;case "neg":v=neg(x);break;case "^":if(y.d!==1n||abs(y.n)>40n)fail("Use an integer power between -40 and 40 for exact arithmetic.");if(!x.n&&!y.n)fail("0^0 is not evaluated.");v=O;for(let i=0n;i<abs(y.n);i++)v=mul(v,x);if(y.n<0n)v=div(O,v);break;}
 steps.push((y?"("+rs(x)+") "+a.op+" ("+rs(y)+")":"−("+rs(x)+")")+" = "+rs(v));return v;
}
function solve(mode,input){if(String(input).length>180)fail("Use at most 180 characters.");switch(mode){case "equation":return equation(input);case "differentiate":return calculus(input,false);case "integrate":return calculus(input,true);case "combination":return count(input,false);case "permutation":return count(input,true);case "determinant":return determinant(input);case "calculate":{const t=parse(input);let exact,exactSteps=[];try{exact=exactNumeric(t,exactSteps);}catch{}if(exact)return {answer:rs(exact),steps:[...exactSteps,"Exact rational result."]};const steps=[],v=numeric(t,steps);return {answer:"≈ "+fmtNum(v),steps:[...steps,"Numerical result rounded to 12 significant digits; angles are in radians."]};}default:fail("Select a supported operation.");}}
const api={solve};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.AcademyMath=api;
})(typeof window==="undefined"?globalThis:window);
