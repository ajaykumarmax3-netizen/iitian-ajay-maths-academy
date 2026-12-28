/* Original Sudoku generation and verification. No external APIs or libraries. */
"use strict";
(function(root){
  const FULL=0x3fe;
  const LEVELS=Object.freeze({easy:{clues:42},medium:{clues:34},hard:{clues:27}});
  const row=i=>Math.floor(i/9), col=i=>i%9, box=i=>Math.floor(row(i)/3)*3+Math.floor(col(i)/3);
  const peers=Array.from({length:81},(_,i)=>Array.from({length:81},(_,j)=>j).filter(j=>j!==i&&(row(i)===row(j)||col(i)===col(j)||box(i)===box(j))));
  const popcount=n=>{let count=0;while(n){n&=n-1;count++;}return count;};
  function validShape(board){return Array.isArray(board)&&board.length===81&&board.every(n=>Number.isInteger(n)&&n>=0&&n<=9);}
  function shuffled(values,rng){
    const a=values.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
  }
  // Minimum-remaining-values search. Stop as soon as more than one solution exists.
  function solve(board,limit=2){
    if(!validShape(board))return {count:0,solution:null};
    const grid=board.slice(),r=Array(9).fill(0),c=Array(9).fill(0),b=Array(9).fill(0);
    for(let i=0;i<81;i++){
      const n=grid[i];if(!n)continue;const bit=1<<n,ri=row(i),ci=col(i),bi=box(i);
      if((r[ri]|c[ci]|b[bi])&bit)return {count:0,solution:null};
      r[ri]|=bit;c[ci]|=bit;b[bi]|=bit;
    }
    let count=0,solution=null;
    function search(){
      let idx=-1,mask=0,best=10;
      for(let i=0;i<81;i++)if(!grid[i]){
        const m=FULL&~(r[row(i)]|c[col(i)]|b[box(i)]),size=popcount(m);
        if(!size)return;if(size<best){idx=i;mask=m;best=size;if(size===1)break;}
      }
      if(idx===-1){count++;if(!solution)solution=grid.slice();return;}
      const ri=row(idx),ci=col(idx),bi=box(idx);
      while(mask&&count<limit){
        const bit=mask&-mask;mask^=bit;grid[idx]=31-Math.clz32(bit);
        r[ri]|=bit;c[ci]|=bit;b[bi]|=bit;
        search();
        r[ri]^=bit;c[ci]^=bit;b[bi]^=bit;grid[idx]=0;
      }
    }
    search();return {count,solution};
  }
  function axes(rng){return shuffled([0,1,2],rng).flatMap(b=>shuffled([0,1,2],rng).map(i=>b*3+i));}
  function fullGrid(rng){
    const rows=axes(rng),cols=axes(rng),digits=shuffled([1,2,3,4,5,6,7,8,9],rng);
    return rows.flatMap(r=>cols.map(c=>digits[(r*3+Math.floor(r/3)+c)%9]));
  }
  function generate(level,rng=Math.random){
    const config=LEVELS[level]||LEVELS.medium;
    let best=null;
    // Each deletion is permitted only if the resulting puzzle still has exactly one solution.
    for(let trial=0;trial<5;trial++){
      const solution=fullGrid(rng),givens=solution.slice();let clues=81;
      for(const i of shuffled(Array.from({length:81},(_,j)=>j),rng)){
        const saved=givens[i];givens[i]=0;
        if(solve(givens,2).count===1)clues--;else givens[i]=saved;
        if(clues===config.clues)return {givens,solution,clues};
      }
      if(!best||clues<best.clues)best={givens,solution,clues};
    }
    return best;
  }
  function conflicts(board){
    const result=new Set();if(!validShape(board))return result;
    for(let i=0;i<81;i++)if(board[i])for(const j of peers[i])if(board[i]===board[j]){result.add(i);result.add(j);}
    return result;
  }
  function complete(board,solution){return validShape(board)&&validShape(solution)&&board.every((n,i)=>n!==0&&n===solution[i]);}
  const api=Object.freeze({LEVELS,validShape,row,col,box,peers,solve,generate,conflicts,complete});
  if(typeof module==="object"&&module.exports)module.exports=api;else root.AcademySudoku=api;
})(typeof globalThis!=="undefined"?globalThis:this);
