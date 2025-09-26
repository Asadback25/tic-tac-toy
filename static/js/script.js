document.addEventListener('DOMContentLoaded', () => {
  const boardEl = document.getElementById('board');
  const scoreXEl = document.getElementById('score-x');
  const scoreOEl = document.getElementById('score-o');
  const undoBtn = document.getElementById('undo-btn');
  const resetBtn = document.getElementById('reset-btn');
  const resetScoresBtn = document.getElementById('reset-scores-btn');
  const overlay = document.getElementById('result-overlay');
  const resultText = document.getElementById('result-text');
  const playAgainBtn = document.getElementById('play-again');
  const closeResultBtn = document.getElementById('close-result');

  let board = Array(9).fill('');
  let history = [];
  let current = 'X';
  let locked = false;
  let scores = { X:0, O:0 };

  buildBoard();
  render();

  function buildBoard() {
    boardEl.innerHTML = '';
    for(let i=0;i<9;i++){
      const btn = document.createElement('button');
      btn.className='cell'; btn.dataset.i=i; btn.tabIndex=i===0?0:-1;
      btn.addEventListener('click',()=>makeMove(i));
      btn.addEventListener('keydown',(e)=>handleKey(e,i));
      boardEl.appendChild(btn);
    }
  }

  function render(){
    boardEl.querySelectorAll('.cell').forEach((c,i)=>{
      c.textContent=board[i]||''; c.classList.remove('x','o','win');
      if(board[i]==='X') c.classList.add('x'); if(board[i]==='O') c.classList.add('o');
    });
    scoreXEl.textContent = scores.X; scoreOEl.textContent = scores.O;
  }

  function handleKey(e,idx){
    const key=e.key; const cols=3;
    let r=Math.floor(idx/cols),c=idx%cols;
    if(key.startsWith('Arrow')){
      e.preventDefault();
      if(key==='ArrowLeft') c=(c+cols-1)%cols;
      if(key==='ArrowRight') c=(c+1)%cols;
      if(key==='ArrowUp') r=(r+3-1)%3;
      if(key==='ArrowDown') r=(r+1)%3;
      focusCell(r*cols+c); return;
    }
    if(key==='Enter'||key===' '){ e.preventDefault(); makeMove(idx); }
  }

  function focusCell(i){ const btn=boardEl.querySelector(`.cell[data-i="${i}"]`); if(btn) btn.focus(); }

  function makeMove(idx){
    if(locked||board[idx]) return;
    board[idx]=current; history.push(idx); render();
    const res=checkWin();
    if(res.winner){ locked=true; highlight(res.line); announceWin(res.winner); scores[res.winner]++; render(); return; }
    if(board.every(Boolean)){ locked=true; announceDraw(); return; }
    current=current==='X'?'O':'X';
  }

  function checkWin(){
    const wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for(const line of wins){ const [a,b,c]=line; if(board[a]&&board[a]===board[b]&&board[a]===board[c]) return {winner:board[a],line}; }
    return {winner:null};
  }

  function highlight(line){ line.forEach(i=>{ boardEl.querySelector(`.cell[data-i="${i}"]`).classList.add('win'); }); }
  function announceWin(w){ resultText.textContent=w+' won!'; showOverlay(); }
  function announceDraw(){ resultText.textContent='Draw!'; showOverlay(); }
  function showOverlay(){ overlay.classList.add('show'); playAgainBtn.focus(); }
  function hideOverlay(){ overlay.classList.remove('show'); focusCell(0); }

  undoBtn.addEventListener('click',()=>{
    if(locked||!history.length) return;
    const last=history.pop(); board[last]=''; current=current==='X'?'O':'X'; render(); focusCell(last);
  });

  resetBtn.addEventListener('click',()=>{ board=Array(9).fill(''); history=[]; current='X'; locked=false; boardEl.querySelectorAll('.cell.win').forEach(el=>el.classList.remove('win')); render(); focusCell(0); });
  resetScoresBtn.addEventListener('click',()=>{ scores={X:0,O:0}; render(); });
  playAgainBtn.addEventListener('click',()=>{ board=Array(9).fill(''); history=[]; current='X'; locked=false; boardEl.querySelectorAll('.cell.win').forEach(el=>el.classList.remove('win')); render(); hideOverlay(); });
  closeResultBtn.addEventListener('click',hideOverlay);
  document.addEventListener('keydown',(e)=>{ if(e.key==='Escape'&&overlay.classList.contains('show')) hideOverlay(); });

  focusCell(0);
});
