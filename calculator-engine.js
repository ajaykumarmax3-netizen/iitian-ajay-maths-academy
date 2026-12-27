/* Original calculators: bounded parser, no eval, exact rational matrix arithmetic. */
"use strict";
(function(root){
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const finite=v=>{if(!Number.isFinite(v))throw Error("Undefined result or numerical overflow.");return v;};
function factorial(n){if(!Number.isInteger(n)||n<0||n>170)throw Error("Factorial requires an integer from 0 to 170.");let v=1;for(let i=2;i<=n;i++)v*=i;return v;}
function count(n,r,perm){if(!Number.isInteger(n)||!Number.isInteger(r)||n<0||r<0||r>n||n>1000)throw Error("Use integers 0 ≤ r ≤ n ≤ 1000.");let v=1,k=perm?r:Math.min(r,n-r);for(let i=1;i<=k;i++){v*=perm?n-i+1:(n-k+i)/i;if(!Number.isFinite(v))throw Error("Result is too large.");}return v;}
function evaluate(source,{angle="RAD",ans=0}={}){
  if(!["RAD","DEG"].includes(angle))throw Error("Choose DEG or RAD.");
  const toRad=x=>angle==="DEG"?x*Math.PI/180:x;
  const fromRad=x=>angle==="DEG"?x*180/Math.PI:x;
  function quadrant(x){const q=angle==="DEG"?x/90:x/(Math.PI/2);return Number.isSafeInteger(q)?((q%4)+4)%4:null;}
  const f1={sin:x=>{const q=quadrant(x);return q===null?Math.sin(toRad(x)):[0,1,0,-1][q];},cos:x=>{const q=quadrant(x);return q===null?Math.cos(toRad(x)):[1,0,-1,0][q];},tan:x=>{const q=quadrant(x);if(q===1||q===3)throw Error("Tangent is undefined at this angle.");return q===null?Math.tan(toRad(x)):0;},asin:x=>fromRad(Math.asin(x)),acos:x=>fromRad(Math.acos(x)),atan:x=>fromRad(Math.atan(x)),sqrt:Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,exp:Math.exp,ln:Math.log,log:Math.log10,log10:Math.log10,floor:Math.floor,ceil:Math.ceil,round:Math.round,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,fact:factorial};
  const f2={ncr:(n,r)=>count(n,r,false),npr:(n,r)=>count(n,r,true),pow:Math.pow};
  const named=k=>own(f1,k)||own(f2,k);
  const consts={pi:Math.PI,e:Math.E,ans:finite(ans)};
  const s=String(source).trim().toLowerCase().replace(/−/g,"-").replace(/×/g,"*").replace(/÷/g,"/").replace(/π/g,"pi").replace(/√/g,"sqrt");
  if(!s||s.length>240)throw Error("Enter an expression (up to 240 characters).");
  const raw=[];let pos=0;
  while(pos<s.length){
    if(/\s/.test(s[pos])){pos++;continue;}
    const m=s.slice(pos).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|^[a-z][a-z0-9]*|^[+\-*/^(),!%]/);
    if(!m)throw Error("Unsupported character: "+s[pos]);raw.push(m[0]);pos+=m[0].length;if(raw.length>160)throw Error("Expression is too long.");
  }
  const num=t=>/^(?:\d|\.)/.test(t||"");
  const tokens=[];
  for(const t of raw){const p=tokens.at(-1);if((num(p)||own(consts,p)||[")","!","%"].includes(p))&&(t==="("||named(t)||own(consts,t)||(p===")"&&num(t))))tokens.push("*");tokens.push(t);}
  let i=0,depth=0;const take=t=>tokens[i]===t?(i++,true):false;
  const expect=t=>{if(!take(t))throw Error("Expected "+t+".");};
  const guard=f=>{if(++depth>64)throw Error("Expression nesting is too deep.");try{return f();}finally{depth--;}};
  function atom(){const t=tokens[i++];if(t==="("){const x=guard(sum);expect(")");return x;}if(num(t))return finite(Number(t));if(own(consts,t))return consts[t];if(named(t)){expect("(");const a=guard(sum);let v;if(own(f2,t)){expect(",");const b=guard(sum);v=f2[t](a,b);}else v=f1[t](a);expect(")");return finite(v);}throw Error("Expected a number, constant, or supported function.");}
  function postfix(){let v=atom();while(tokens[i]==="!"||tokens[i]==="%"){v=tokens[i++]==="!"?factorial(v):v/100;}return finite(v);}
  function power(){const a=postfix();return take("^")?finite(Math.pow(a,guard(unary))):a;}
  function unary(){if(take("+"))return guard(unary);if(take("-"))return -guard(unary);return power();}
  function product(){let a=unary();while(tokens[i]==="*"||tokens[i]==="/"){const op=tokens[i++],b=unary();a=finite(op==="*"?a*b:a/b);}return a;}
  function sum(){let a=product();while(tokens[i]==="+"||tokens[i]==="-"){const op=tokens[i++],b=product();a=finite(op==="+"?a+b:a-b);}return a;}
  const v=sum();if(i!==tokens.length)throw Error("Unexpected "+tokens[i]+". Use explicit operators between numbers.");return finite(v);
}
// Rational arithmetic uses reduced signed BigInt fractions. All matrix calculations are exact.
const abs=n=>n<0n?-n:n;
const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a||1n;};
function rational(n,d=1n){if(d===0n)throw Error("A fraction denominator cannot be zero.");if(d<0n){n=-n;d=-d;}const g=gcd(n,d);n/=g;d/=g;if(abs(n).toString().length>300||d.toString().length>300)throw Error("Exact intermediate result is too large.");return {n,d};}
const Z=rational(0n),O=rational(1n);
const isZero=a=>a.n===0n;
const add=(a,b)=>rational(a.n*b.d+b.n*a.d,a.d*b.d);
const sub=(a,b)=>rational(a.n*b.d-b.n*a.d,a.d*b.d);
const mul=(a,b)=>rational(a.n*b.n,a.d*b.d);
const div=(a,b)=>rational(a.n*b.d,a.d*b.n);
const neg=a=>rational(-a.n,a.d);
const str=a=>a.d===1n?String(a.n):a.n+"/"+a.d;
function dec(a){const s=Number(a.n)/Number(a.d);return Number.isFinite(s)?Number(s.toPrecision(12)).toString():"—";}
function parseCell(value){
  const s=String(value).trim().replace(/−/g,"-");
  if(!s||s.length>42)throw Error("Enter an integer, decimal, or fraction (max. 42 characters).");
  const fraction=s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if(fraction)return rational(BigInt(fraction[1]),BigInt(fraction[2]));
  const m=s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
  if(!m||!(m[2]||m[3]))throw Error("Use a number or fraction such as -2, 0.5 or 3/4.");
  const digits=(m[2]||"")+(m[3]||""), exponent=Number(m[4]||0)-(m[3]||"").length;
  if(!Number.isInteger(exponent)||Math.abs(exponent)>40)throw Error("Exponent must stay within the supported range.");
  let n=BigInt(digits)*(m[1]==="-"?-1n:1n);
  return exponent<0?rational(n,10n**BigInt(-exponent)):rational(n*10n**BigInt(exponent));
}
const shape=m=>[m.length,m[0]?.length||0];
function parseMatrix(m){if(!Array.isArray(m)||m.length<1||m.length>5||!Array.isArray(m[0])||m[0].length<1||m[0].length>5||m.some(row=>!Array.isArray(row)||row.length!==m[0].length))throw Error("Matrices must have 1–5 rows and columns.");return m.map(row=>row.map(parseCell));}
const clone=m=>m.map(row=>row.slice());
const identity=n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?O:Z));
const transpose=m=>m[0].map((_,j)=>m.map(row=>row[j]));
const square=m=>{if(m.length!==m[0].length)throw Error("This operation requires a square matrix.");};
function reduce(input,pivotColumns=input[0].length,mode="rref"){
  const m=clone(input),steps=[],pivots=[];let row=0,det=O,swaps=0;
  const record=op=>{steps.push({op,matrix:clone(m)});};
  for(let col=0;col<pivotColumns&&row<m.length;col++){
    let p=row;while(p<m.length&&isZero(m[p][col]))p++;
    if(p===m.length)continue;
    if(p!==row){[m[p],m[row]]=[m[row],m[p]];swaps++;record("R"+(row+1)+" ↔ R"+(p+1));}
    const pivot=m[row][col];det=mul(det,pivot);
    if(mode==="rref"&&str(pivot)!=="1"){m[row]=m[row].map(x=>div(x,pivot));record("R"+(row+1)+" ← R"+(row+1)+" / ("+str(pivot)+")");}
    for(let j=mode==="rref"?0:row+1;j<m.length;j++){
      if(j===row||isZero(m[j][col]))continue;
      const k=mode==="rref"?m[j][col]:div(m[j][col],m[row][col]);
      m[j]=m[j].map((x,i)=>sub(x,mul(k,m[row][i])));
      record("R"+(j+1)+" ← R"+(j+1)+" − ("+str(k)+") R"+(row+1));
    }
    pivots.push(col);row++;
  }
  return {matrix:m,steps,pivots,rank:row,det:swaps%2?neg(det):det};
}
function scalar(title,value,note="",steps=[]){return {title,value,note,steps};}
function matrix(title,values,note="",steps=[]){return {title,matrix:values,note,steps};}
function operate(op,rawA,rawB){
  const A=parseMatrix(rawA),[m,n]=shape(A);
  if(op==="transpose")return matrix("Aᵀ",transpose(A),"Rows become columns.");
  if(op==="trace"){square(A);return scalar("tr(A)",A.reduce((t,row,i)=>add(t,row[i]),Z),"Sum of diagonal entries.");}
  if(op==="add"||op==="subtract"||op==="multiply"||op==="solve"){
    const B=parseMatrix(rawB),[p,q]=shape(B);
    if(op==="solve"){
      if(p!==m||q!==1)throw Error("For Ax = b, b must be a column vector with the same row count as A.");
      const r=reduce(A.map((v,i)=>[...v,B[i][0]]),n);
      const inconsistent=r.matrix.some(v=>v.slice(0,n).every(isZero)&&!isZero(v[n]));
      if(inconsistent)return matrix("Reduced augmented matrix",r.matrix,"No solution: a zero coefficient row has a nonzero right-hand side.",r.steps);
      if(r.rank<n){
        const free=Array.from({length:n},(_,i)=>i).filter(i=>!r.pivots.includes(i)),particular=Array.from({length:n},()=>[Z]);
        r.pivots.forEach((j,i)=>particular[j]=[r.matrix[i][n]]);
        const basis=free.map(j=>{const v=Array.from({length:n},()=>Z);v[j]=O;r.pivots.forEach((p,i)=>v[p]=neg(r.matrix[i][j]));return v;});
        return {...matrix("Particular solution x₀",particular,"Infinitely many solutions: x = x₀ + Σ tᵢvᵢ (parameters tᵢ arbitrary). Free columns: "+free.map(i=>i+1).join(", ")+".",r.steps),extra:basis.length?{title:"Null-space basis (columns vᵢ)",matrix:transpose(basis)}:null};
      }
      const x=Array.from({length:n},()=>[Z]);r.pivots.forEach((j,i)=>x[j]=[r.matrix[i][n]]);
      return matrix("Unique solution x",x,"Every variable column has a pivot.",r.steps);
    }
    if(op==="multiply"){
      if(n!==p)throw Error("For AB, columns of A must equal rows of B.");
      return matrix("AB",A.map(row=>Array.from({length:q},(_,j)=>row.reduce((t,v,k)=>add(t,mul(v,B[k][j])),Z))),"Each entry is the dot product of a row of A and a column of B.");
    }
    if(m!==p||n!==q)throw Error("A and B must have equal dimensions.");
    return matrix(op==="add"?"A + B":"A − B",A.map((row,i)=>row.map((v,j)=>op==="add"?add(v,B[i][j]):sub(v,B[i][j]))),"Combine corresponding entries.");
  }
  if(op==="determinant"){square(A);const r=reduce(A,n,"echelon");return scalar("det(A)",r.rank===n?r.det:Z,"Eliminate below the pivots. The product of pivots is adjusted by the sign of row swaps; a missing pivot gives determinant zero.",r.steps);}
  if(op==="inverse"){square(A);const r=reduce(A.map((v,i)=>[...v,...identity(n)[i]]),n);if(r.rank!==n)return matrix("Reduced augmented matrix [A | I]",r.matrix,"A is singular: its inverse does not exist.",r.steps);return matrix("A⁻¹",r.matrix.map(v=>v.slice(n)),"Gauss–Jordan elimination transforms [A | I] into [I | A⁻¹].",r.steps);}
  if(op==="rank"||op==="rref"){const r=reduce(A);return op==="rank"?{...scalar("rank(A)",rational(BigInt(r.rank)),"The rank is the number of pivot columns.",r.steps),extra:{title:"Reduced row-echelon form",matrix:r.matrix}}:matrix("Reduced row-echelon form",r.matrix,"Rank = "+r.rank+". Pivot columns: "+(r.pivots.map(p=>p+1).join(", ")||"none")+".",r.steps);}
  if(op==="eigen"){
    if(m!==2||n!==2)throw Error("Eigenvalue calculator supports 2 × 2 matrices.");
    const tr=add(A[0][0],A[1][1]),det=sub(mul(A[0][0],A[1][1]),mul(A[0][1],A[1][0]));
    const disc=sub(mul(tr,tr),mul(rational(4n),det)),center=div(tr,rational(2n));
    const val=a=>Number(a.n)/Number(a.d),sqrt=Math.sqrt(Math.abs(val(disc)))/2,real=val(center);
    const fmt=x=>Number.isFinite(x)?Number(x.toPrecision(12)).toString():"Out of range";
    if(!Number.isFinite(sqrt)||!Number.isFinite(real))throw Error("Eigenvalue approximation is outside numerical range.");
    let values;
    if(disc.n<0n)values=[fmt(real)+" + "+fmt(sqrt)+"i",fmt(real)+" − "+fmt(sqrt)+"i"];
    else if(disc.n===0n)values=[str(center),str(center)];
    else {
      // Compute the second root from the product to reduce cancellation.
      const x=real>=0?real+sqrt:real-sqrt, y=x===0?real-sqrt:val(det)/x;
      values=[fmt(x),fmt(y)];
    }
    return {title:"Eigenvalues (2 × 2)",text:values.join("; "),note:"Characteristic polynomial: λ² − ("+str(tr)+")λ + ("+str(det)+"). Discriminant = "+str(disc)+". Roots shown numerically (repeated rational roots exact).",steps:[]};
  }
  throw Error("Choose a matrix operation.");
}
root.AcademyCalculator=Object.freeze({evaluate,factorial,formatNumber:x=>Number(x.toPrecision(12)).toString(),parseCell,str,dec,operate,parseMatrix,reduce});
})(typeof window==="object"?window:globalThis);
