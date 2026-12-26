import './style.css';
import { DiscordSDK } from '@discord/embedded-app-sdk';

const app = document.querySelector('#app');
const clientId = import.meta.env.VITE_DISCORD_CLIENT_ID;
let discordStatus = 'Modo navegador / prévia';
let discordSdk = null;

async function connectDiscord() {
  if (!clientId || clientId.includes('COLOQUE')) return;
  try {
    discordSdk = new DiscordSDK(clientId);
    await discordSdk.ready();
    discordStatus = 'Conectado ao Discord';
    renderHome();
  } catch (err) {
    console.warn('Discord SDK ainda não conectado:', err);
  }
}
connectDiscord();

const games = [
  { id:'ttt', icon:'❎', name:'Tic Tac Toe', desc:'Jogo da velha • 2 jogadores' },
  { id:'snake', icon:'🐍', name:'Snake', desc:'Arcade clássico • solo' },
  { id:'rps', icon:'✊', name:'Pedra, Papel e Tesoura', desc:'Desafie a máquina • solo' },
  { id:'mines', icon:'💣', name:'Campo Minado', desc:'Encontre as casas seguras • solo' }
];

function frame(content) {
  app.innerHTML = `<main class="shell">
    <header class="topbar">
      <div class="logo">MINIGAMES <span>HUB</span></div>
      <div class="status">● ${discordStatus}</div>
    </header>${content}</main>`;
}
function renderHome() {
  frame(`<section class="hero">
    <div class="eyebrow">INSERT COIN • PLAYER 1 READY</div>
    <h1>Choose your game.</h1>
    <p class="sub">Uma coleção de minigames direto no Discord.</p>
    <div class="actions">
      <button class="btn" id="solo">SOLO MODE</button>
      <button class="btn secondary" id="multi">MULTIPLAYER</button>
    </div>
  </section>
  <div class="section-title">▸ GAME SELECT</div>
  <section class="grid">${games.map(g=>`<button class="game-card" data-game="${g.id}">
    <div class="game-icon">${g.icon}</div><strong>${g.name}</strong><small>${g.desc}</small>
  </button>`).join('')}</section>
  <div class="note">Versão inicial: os quatro jogos já podem ser testados. O modo multiplayer será conectado às salas do Discord na próxima etapa.</div>`);
  document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>openGame(b.dataset.game));
  document.querySelector('#solo').onclick=()=>document.querySelector('[data-game="snake"]').scrollIntoView({behavior:'smooth'});
  document.querySelector('#multi').onclick=()=>alert('O multiplayer em tempo real será ativado na próxima etapa. Por enquanto, teste os jogos solo e o Tic Tac Toe local.');
}
function gameShell(title, body) {
  frame(`<section class="panel">
    <div class="panel-head"><h2>${title}</h2><button class="btn secondary" id="back">← MENU</button></div>
    ${body}
  </section>`);
  document.querySelector('#back').onclick=renderHome;
}
function openGame(id) {
  if(id==='ttt') ticTacToe();
  if(id==='rps') rps();
  if(id==='snake') snake();
  if(id==='mines') mines();
}

function ticTacToe() {
  let board=Array(9).fill(''), turn='X', done=false;
  const win=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const draw=()=>gameShell('TIC TAC TOE',`<p class="muted center">Dois jogadores no mesmo dispositivo • X começa</p>
    <div class="big-result center" id="result">${done?'Fim de jogo':`Vez de ${turn}`}</div>
    <div class="board ttt">${board.map((v,i)=>`<button class="cell ${v.toLowerCase()}" data-cell="${i}">${v}</button>`).join('')}</div>
    <div class="center"><button class="btn" id="reset">RESTART</button></div>`);
  const check=()=>{const line=win.find(([a,b,c])=>board[a]&&board[a]===board[b]&&board[b]===board[c]);if(line)return `${board[line[0]]} venceu!`;if(board.every(Boolean))return 'Empate!';return null;};
  const bind=()=>{document.querySelectorAll('[data-cell]').forEach(b=>b.onclick=()=>{let i=+b.dataset.cell;if(done||board[i])return;board[i]=turn;let result=check();if(result){done=true;}else turn=turn==='X'?'O':'X';draw();bind();});document.querySelector('#reset').onclick=()=>{board=Array(9).fill('');turn='X';done=false;ticTacToe();};};
  draw();bind();
}

function rps() {
  const options=[['✊','Pedra'],['✋','Papel'],['✌️','Tesoura']];
  gameShell('ROCK • PAPER • SCISSORS',`<p class="muted center">Escolha sua jogada.</p><div class="choices">${options.map(([e,n])=>`<button class="choice" data-rps="${n}" aria-label="${n}">${e}</button>`).join('')}</div>
  <div class="big-result center" id="rps-result">READY?</div><p class="center muted" id="rps-detail"></p><div class="center"><button class="btn secondary" id="again">RESET</button></div>`);
  document.querySelectorAll('[data-rps]').forEach(b=>b.onclick=()=>{const you=b.dataset.rps;const cpu=options[Math.floor(Math.random()*3)][1];let result=you===cpu?'EMPATE':((you==='Pedra'&&cpu==='Tesoura')||(you==='Papel'&&cpu==='Pedra')||(you==='Tesoura'&&cpu==='Papel'))?'VOCÊ VENCEU!':'CPU VENCEU!';document.querySelector('#rps-result').textContent=result;document.querySelector('#rps-detail').textContent=`Você: ${you} • CPU: ${cpu}`;});
  document.querySelector('#again').onclick=()=>rps();
}

function snake() {
  let body=[ [8,8],[7,8],[6,8] ], dir=[1,0], food=[11,8], score=0, timer=null, ended=false;
  const draw=()=>{gameShell('SNAKE',`<p class="muted center">Use as setas do teclado ou os botões.</p><div class="big-result center">SCORE: ${score}</div><div class="snake-board">${Array.from({length:256},(_,i)=>{let x=i%16,y=Math.floor(i/16);let cls=body.some(([a,b])=>a===x&&b===y)?'snake':food[0]===x&&food[1]===y?'food':'';return `<div class="snake-cell ${cls}"></div>`}).join('')}</div><div class="controls"><button data-dir="0,-1">↑</button><button data-dir="-1,0">←</button><button data-dir="0,1">↓</button><button data-dir="1,0">→</button></div><p class="center big-result">${ended?'GAME OVER':''}</p><div class="center"><button class="btn" id="start">START / RESTART</button></div>`);
    document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>changeDir(b.dataset.dir.split(',').map(Number)));
    document.querySelector('#start').onclick=()=>{clearInterval(timer);body=[[8,8],[7,8],[6,8]];dir=[1,0];food=[11,8];score=0;ended=false;draw();timer=setInterval(tick,150);};
  };
  const changeDir=d=>{if(d[0]!==-dir[0]||d[1]!==-dir[1])dir=d;};
  const tick=()=>{if(ended)return;let head=[body[0][0]+dir[0],body[0][1]+dir[1]];if(head[0]<0||head[0]>15||head[1]<0||head[1]>15||body.some(([x,y])=>x===head[0]&&y===head[1])){ended=true;clearInterval(timer);draw();return;}body.unshift(head);if(head[0]===food[0]&&head[1]===food[1]){score++;do{food=[Math.floor(Math.random()*16),Math.floor(Math.random()*16)];}while(body.some(([x,y])=>x===food[0]&&y===food[1]));}else body.pop();draw();};
  window.onkeydown=e=>{const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(m[e.key])changeDir(m[e.key]);};
  draw();
}

function mines() {
  const N=8, bombs=new Set(), opened=new Set(), flags=new Set();let ended=false;
  while(bombs.size<10){bombs.add(Math.floor(Math.random()*N*N));}
  const neighbors=i=>{let x=i%N,y=Math.floor(i/N),a=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let xx=x+dx,yy=y+dy;if((dx||dy)&&xx>=0&&xx<N&&yy>=0&&yy<N)a.push(yy*N+xx);}return a;};
  const count=i=>neighbors(i).filter(n=>bombs.has(n)).length;
  const reveal=i=>{if(opened.has(i)||flags.has(i)||ended)return;if(bombs.has(i)){ended=true;bombs.forEach(n=>opened.add(n));}else{opened.add(i);if(count(i)===0)neighbors(i).forEach(n=>{if(!bombs.has(n))reveal(n);});}draw();};
  const draw=()=>{let won=opened.size===N*N-bombs.size&&!ended;gameShell('MINESWEEPER',`<p class="muted center">10 minas • Toque para abrir • Clique direito para marcar (segure no celular)</p><div class="big-result center">${ended?'BOOM! TENTE NOVAMENTE':won?'VOCÊ VENCEU!':`Bandeiras: ${flags.size}/10`}</div><div class="mine-grid">${Array.from({length:64},(_,i)=>{let open=opened.has(i),bomb=bombs.has(i);return `<button class="mine-cell ${open?'open':''} ${flags.has(i)?'flag':''}" data-mine="${i}">${open?(bomb?'✹':count(i)||''):flags.has(i)?'⚑':''}</button>`}).join('')}</div><div class="center"><button class="btn" id="new">NEW BOARD</button></div>`);
    document.querySelectorAll('[data-mine]').forEach(b=>{let i=+b.dataset.mine;b.onclick=()=>reveal(i);b.oncontextmenu=e=>{e.preventDefault();if(!opened.has(i)&&!ended){flags.has(i)?flags.delete(i):flags.add(i);draw();}};let hold; b.ontouchstart=()=>hold=setTimeout(()=>{if(!opened.has(i)&&!ended){flags.add(i);draw();}},500);b.ontouchend=()=>clearTimeout(hold);});
    document.querySelector('#new').onclick=()=>mines();
  };
  draw();
}
renderHome();
