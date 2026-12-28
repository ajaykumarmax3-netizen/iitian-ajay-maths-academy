"use strict";
(()=>{
  const S=window.AcademySudoku,$=id=>document.getElementById(id);
  if(!S||!$('sudoku-board'))return;
  const KEY="iitian-ajay-sudoku-v1",levels=Object.keys(S.LEVELS);
  const fresh=()=>Object.fromEntries(levels.map(l=>[l,{solved:0,best:null}]));
  const levelSelect=$('sudoku-level'),section=$('sudoku'),boardEl=$('sudoku-board'),keypad=$('sudoku-keys');
  const safeInt=(v,max=999999999)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
  let stats=fresh(),saved=null,puzzle,board,notes,selected,level,history=[],hints=0,elapsed=0,started=false,finished=false,pencil=false,checked=false;
  let lastTick=Date.now(),lastSave=lastTick,noticeText="",noticeTone="";
  try{
    saved=JSON.parse(localStorage.getItem(KEY)||"null");
    for(const l of levels){
      stats[l].solved=safeInt(saved?.stats?.[l]?.solved);
      const best=saved?.stats?.[l]?.best;
      stats[l].best=Number.isSafeInteger(best)&&best>=0?Math.min(best,359999):null;
    }
  }catch{}
  const timeText=seconds=>{
    const s=Math.max(0,Math.floor(seconds));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
  };
  function status(message,tone=""){noticeText=message;noticeTone=tone;}
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify({stats,progress:{level,givens:puzzle.givens,board,notes,selected,hints,elapsed,started,finished,pencil}}));}catch{}
  }
  function tick(){
    const now=Date.now(),delta=Math.max(0,now-lastTick);lastTick=now;
    if(started&&!finished&&!section.hidden&&!document.hidden)elapsed=Math.min(359999000,elapsed+delta);
    const time=timeText(elapsed/1000);if($('sudoku-time').textContent!==time)$('sudoku-time').textContent=time;
    if(now-lastSave>5000&&started&&!finished){lastSave=now;save();}
  }
  function updateStats(){
    $('sudoku-solved').textContent=stats[level].solved;
    $('sudoku-best').textContent=stats[level].best===null?"—":timeText(stats[level].best);
    $('sudoku-hint-count').textContent=hints;
    $('sudoku-filled').textContent=board.filter(Boolean).length+" / 81";
  }
  const cells=Array.from({length:81},(_,i)=>{
    const b=document.createElement("button");
    b.type="button";b.className="sudoku-cell";b.dataset.index=i;
    b.addEventListener("click",()=>{selected=i;render();save();});
    b.addEventListener("keydown",e=>{
      const moves={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9};
      if(Object.prototype.hasOwnProperty.call(moves,e.key)){
        e.preventDefault();const r=S.row(selected),c=S.col(selected);
        if(e.key==="ArrowLeft")selected=r*9+((c+8)%9);
        else if(e.key==="ArrowRight")selected=r*9+((c+1)%9);
        else if(e.key==="ArrowUp")selected=((r+8)%9)*9+c;
        else selected=((r+1)%9)*9+c;
        render();cells[selected].focus();save();
      }else if(/^[1-9]$/.test(e.key)){e.preventDefault();enter(Number(e.key));}
      else if(e.key==="Backspace"||e.key==="Delete"||e.key==="0"){e.preventDefault();enter(0);}
    });
    boardEl.append(b);return b;
  });
  const keys=Array.from({length:9},(_,i)=>{
    const b=document.createElement("button");b.type="button";b.className="sudoku-key";
    b.textContent=i+1;b.setAttribute("aria-label","Enter "+(i+1));b.addEventListener("click",()=>enter(i+1));keypad.append(b);return b;
  });
  function render(){
    const conflict=S.conflicts(board);
    const editable=!finished&&!puzzle.givens[selected];
    const n=board[selected];
    for(let i=0;i<81;i++){
      const cell=cells[i],given=!!puzzle.givens[i],value=board[i],marks=notes[i];
      const wrong=checked&&value!==0&&value!==puzzle.solution[i];
      cell.classList.toggle("sudoku-given",given);
      cell.classList.toggle("sudoku-selected",i===selected);
      cell.classList.toggle("sudoku-related",i!==selected&&S.peers[selected].includes(i));
      cell.classList.toggle("sudoku-same",!!n&&value===n&&i!==selected);
      cell.classList.toggle("sudoku-conflict",conflict.has(i));
      cell.classList.toggle("sudoku-wrong",wrong);
      cell.setAttribute("aria-pressed",String(i===selected));
      cell.tabIndex=i===selected?0:-1;
      let label="Row "+(S.row(i)+1)+", column "+(S.col(i)+1)+": "+(value||"empty");
      if(given)label+=", given";if(conflict.has(i))label+=", conflict";if(wrong)label+=", incorrect";
      if(!value&&marks)label+=", notes "+Array.from({length:9},(_,d)=>d+1).filter(d=>marks&(1<<d)).join(", ");
      cell.setAttribute("aria-label",label);
      if(value||!marks){cell.textContent=value||"";}
      else{
        const grid=document.createElement("span");grid.className="sudoku-notes-grid";grid.setAttribute("aria-hidden","true");
        for(let d=1;d<=9;d++){const mark=document.createElement("span");mark.textContent=marks&(1<<d)?d:"";grid.append(mark);}
        cell.replaceChildren(grid);
      }
    }
    keys.forEach(k=>k.disabled=!editable);
    $('sudoku-erase').disabled=!editable||(!board[selected]&&!notes[selected]);
    $('sudoku-pencil').disabled=finished;
    $('sudoku-pencil').setAttribute("aria-pressed",String(pencil));
    $('sudoku-pencil').textContent=pencil?"Notes: On":"Notes: Off";
    $('sudoku-hint').disabled=finished;
    $('sudoku-check').disabled=finished;
    $('sudoku-undo').disabled=finished||!history.length;
    $('sudoku-status').textContent=noticeText;
    $('sudoku-status').classList.toggle("is-success",noticeTone==="success");
    $('sudoku-status').classList.toggle("is-retry",noticeTone==="retry");
    tick();updateStats();
  }
  function remember(i){history.push({i,value:board[i],notes:notes[i]});if(history.length>100)history.shift();}
  function start(){tick();started=true;}
  function settle(){
    if(!S.complete(board,puzzle.solution))return false;
    tick();finished=true;checked=false;stats[level].solved=safeInt(stats[level].solved+1);
    const seconds=Math.floor(elapsed/1000);
    if(!hints&&(stats[level].best===null||seconds<stats[level].best))stats[level].best=seconds;
    status("Solved! Well done — "+timeText(seconds)+(hints?" with "+hints+" hint"+(hints===1?"":"s")+".":" without hints."),"success");
    return true;
  }
  function enter(number){
    if(finished||puzzle.givens[selected])return;
    const i=selected;
    if(number===0){if(!board[i]&&!notes[i])return;remember(i);board[i]=0;notes[i]=0;}
    else if(pencil){if(board[i]){status("Erase the value first to add pencil notes.");render();return;}remember(i);notes[i]^=1<<number;}
    else{if(board[i]===number&&!notes[i])return;remember(i);board[i]=number;notes[i]=0;}
    start();checked=false;
    if(!settle())status(S.conflicts(board).size?"There is a repeated digit in a row, column or box.":"Keep going. Each row, column and 3 × 3 box needs digits 1–9.",S.conflicts(board).size?"retry":"");
    render();save();
  }
  function newPuzzle(nextLevel){
    tick();level=nextLevel;levelSelect.value=level;puzzle=S.generate(level);
    board=puzzle.givens.slice();notes=Array(81).fill(0);selected=board.indexOf(0);
    history=[];hints=0;elapsed=0;started=false;finished=false;checked=false;pencil=false;lastTick=Date.now();
    status("Select an empty cell, then choose a digit. Clues are fixed.");render();save();
  }
  function restore(p){
    if(!p||!levels.includes(p.level)||!S.validShape(p.givens)||!S.validShape(p.board)||!p.givens.some(n=>n===0))return false;
    // Verify the stored puzzle before resuming; invalid browser storage is discarded.
    const solved=S.solve(p.givens,2);
    if(solved.count!==1||!p.board.every((n,i)=>!p.givens[i]||n===p.givens[i]))return false;
    level=p.level;levelSelect.value=level;puzzle={givens:p.givens.slice(),solution:solved.solution,clues:p.givens.filter(Boolean).length};
    board=p.board.slice();notes=Array.from({length:81},(_,i)=>!board[i]&&Number.isInteger(p.notes?.[i])?(p.notes[i]&0x3fe):0);
    selected=Number.isInteger(p.selected)&&p.selected>=0&&p.selected<81?p.selected:board.indexOf(0);if(selected<0)selected=0;
    hints=safeInt(p.hints);elapsed=typeof p.elapsed==="number"&&Number.isFinite(p.elapsed)?Math.min(359999000,Math.max(0,p.elapsed)):0;
    started=p.started===true;finished=S.complete(board,puzzle.solution);pencil=p.pencil===true;history=[];checked=false;
    status(finished?"Puzzle solved! Start a new puzzle when you are ready.":"Previous puzzle restored. Continue solving.",finished?"success":"");
    render();return true;
  }
  $('sudoku-pencil').addEventListener("click",()=>{pencil=!pencil;status(pencil?"Pencil notes on. Tap digits to toggle candidates.":"Pencil notes off. Tap digits to enter answers.");render();save();});
  $('sudoku-erase').addEventListener("click",()=>enter(0));
  $('sudoku-undo').addEventListener("click",()=>{
    if(finished||!history.length)return;const item=history.pop();selected=item.i;board[selected]=item.value;notes[selected]=item.notes;checked=false;
    status("Last move undone.");render();save();
  });
  $('sudoku-hint').addEventListener("click",()=>{
    if(finished)return;
    let i=selected;
    if(puzzle.givens[i]||board[i]===puzzle.solution[i])i=board.findIndex((n,j)=>!puzzle.givens[j]&&n!==puzzle.solution[j]);
    if(i<0)return;
    start();remember(i);selected=i;board[i]=puzzle.solution[i];notes[i]=0;hints=safeInt(hints+1);checked=false;
    if(!settle())status("Hint filled one cell. This round is now assisted.");
    render();save();
  });
  $('sudoku-check').addEventListener("click",()=>{
    if(finished)return;checked=true;
    const wrong=board.filter((n,i)=>n&&n!==puzzle.solution[i]).length,empty=board.filter(n=>!n).length;
    status(wrong?wrong+" incorrect "+(wrong===1?"cell":"cells")+" highlighted. "+empty+" empty.":"All entered digits are correct. "+empty+" empty "+(empty===1?"cell":"cells")+" remaining.",wrong?"retry":"success");
    render();
  });
  function requestNew(nextLevel){
    if(started&&!finished&&!window.confirm("Start a new Sudoku? Your current unfinished puzzle will be replaced.")){levelSelect.value=level;return;}
    newPuzzle(nextLevel);
  }
  $('sudoku-new').addEventListener("click",()=>requestNew(level));
  levelSelect.addEventListener("change",()=>requestNew(levelSelect.value));
  $('sudoku-clear-stats').addEventListener("click",()=>{stats[level]={solved:0,best:null};updateStats();save();});
  if(!restore(saved?.progress))newPuzzle("medium");
  setInterval(tick,300);
  document.addEventListener("visibilitychange",()=>{lastTick=Date.now();save();});
  window.addEventListener("pagehide",()=>{tick();save();});
  if(typeof MutationObserver!=="undefined")new MutationObserver(()=>{lastTick=Date.now();}).observe(section,{attributes:true,attributeFilter:["hidden"]});
})();
