const app = document.querySelector('#app');
const modal = document.querySelector('#modal');

const read = (k,d)=>{ try{return JSON.parse(localStorage.getItem(k)) ?? d}catch{return d} };
const save = (k,v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch{} };
const esc = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = (s='') => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const btn = (label, handler, extra='') => { const b = document.createElement('button'); b.innerHTML = label; if(extra) b.className = extra; b.onclick = handler; return b; };
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

let content = {...ORIGINAL, ...read('vale-romantico-content',{})};
let done = read('vale-romantico-stars', []);
let current = 0;
let screen = 'home';

const names = [
  'Praça das Lanternas',
  'Confeitaria dos Desejos',
  'Floresta Nevada',
  'Ponte da Aurora',
  'Torre dos Sinos',
  'Árvore da Esperança'
];
const cities = [
  'Estrasburgo · França',
  'Viena · Áustria',
  'Rovaniemi · Finlândia',
  'Praga · Chéquia',
  'Londres · Reino Unido',
  'Nova Iorque · EUA'
];
const locations = [
  {image:'assets/local0.png'},
  {image:'assets/local1.png'},
  {image:'assets/local2.png'},
  {image:'assets/local3.png'},
  {image:'assets/local4.png'},
  {image:'assets/local5.png'}
];
const hotspots = [
  [17,35], [35,63], [65,26], [72,51], [46,27], [80,73]
];

function stars(){ return '★'.repeat(done.length) + '☆'.repeat(6-done.length) }
function resetKeyNav(){ document.onkeydown = null; }
function topbar(backLabel, backFn, title){
  const bar = document.createElement('div');
  bar.className = 'topbar';
  bar.append(btn('← ' + backLabel, backFn));
  const mid = document.createElement('div');
  mid.className = 'title';
  mid.innerHTML = `<div>${esc(title)}</div><div class="stars">${stars()}</div>`;
  bar.append(mid);
  bar.append(btn('Diário', openJournal));
  return bar;
}

function openJournal(){
  modal.innerHTML = `
    <h2>Diário das seis estrelas</h2>
    <p>À medida que completas cada lugar, a história da família volta a brilhar.</p>
    ${names.map((n,i)=>`<p><b>${done.includes(i)?'★':'☆'} ${esc(n)}</b><br>${done.includes(i)?esc(content.rewards[i]):'Ainda por descobrir.'}</p>`).join('')}
    <div class="actions" style="justify-content:flex-end"><button id="closeDiary">Fechar</button></div>`;
  modal.showModal();
  $('#closeDiary').onclick = () => modal.close();
}

function mount(node){ app.innerHTML = ''; app.append(node); window.scrollTo(0,0); }

function home(){
  screen = 'home'; resetKeyNav();
  const root = document.createElement('section');
  root.className = 'hero';
  const box = document.createElement('div');
  box.className = 'hero-content soft-card organic';
  box.innerHTML = `
    <div class="eyebrow">Para o Pedro</div>
    <h1>As Seis Estrelas do Vale de Natal</h1>
    <p>Uma aventura romântica e mágica, feita para reviver memórias vossas e trazer o Natal de volta à aldeia encantada.</p>`;
  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(btn('Abrir a nossa história ✦', story));
  if(new URLSearchParams(location.search).get('editar') === '1') actions.append(btn('Personalizar textos', editor));
  box.append(actions);
  root.append(box);
  mount(root);
}

function story(){
  screen = 'story'; resetKeyNav();
  const wrap = document.createElement('section');
  wrap.className = 'story-wrap';
  wrap.append(topbar('Início', home, 'O conto da nossa família'));
  const shell = document.createElement('div');
  shell.className = 'story-shell';
  shell.innerHTML = `
    <div class="story-card paper organic">
      <div class="story-illustration">
        <img src="assets/familia.png" alt="A nossa família num vale de Natal">
      </div>
      <div class="story-text">
        <div class="eyebrow">Prólogo</div>
        <h2>Era uma vez…</h2>
        ${content.intro.split(/\n\n+/).map((p,i)=>`<p class="${i===0?'lead':''}">${esc(p)}</p>`).join('')}
        <div class="mission-box">
          <p><b>Missão para o Pedro:</b> para que as seis estrelas voltem a iluminar a árvore encantada, terás de desvendar seis desafios, recordar momentos vossos e guiar a família até à meia-noite de Natal.</p>
          <div class="actions" style="justify-content:flex-start"><button id="toMap">Começar a aventura ✦</button></div>
        </div>
      </div>
    </div>`;
  wrap.append(shell);
  mount(wrap);
  $('#toMap').onclick = mapView;
}

function mapView(){
  screen = 'map'; resetKeyNav();
  const wrap = document.createElement('section');
  wrap.className = 'map-wrap';
  wrap.append(topbar('História', story, 'Mapa encantado do vale'));
  const board = document.createElement('div');
  board.className = 'map-board';
  board.innerHTML = `<img src="assets/mapa.png" alt="Mapa das seis estrelas do vale de Natal">`;
  hotspots.forEach((pos,i)=>{
    const b = document.createElement('button');
    b.className = 'hotspot' + (done.includes(i)?' done':'');
    b.style.left = pos[0]+'%';
    b.style.top = pos[1]+'%';
    b.setAttribute('aria-label', names[i]);
    b.innerHTML = `<span>${i+1}</span>`;
    b.onclick = ()=> locationView(i);
    board.append(b);
  });
  wrap.append(board);
  const legend = document.createElement('div');
  legend.className = 'map-legend';
  names.forEach((n,i)=>{
    const card = document.createElement('div');
    card.className = 'legend-pill soft-card organic';
    card.innerHTML = `<b>${i+1}. ${esc(n)}</b><div>${esc(cities[i])}</div><div style="margin-top:.4rem;color:#fbe7c0">${done.includes(i)?'Estrela recuperada ✦':'Desafio por cumprir'}</div>`;
    card.onclick = ()=>locationView(i);
    legend.append(card);
  });
  wrap.append(legend);
  const footer = document.createElement('div');
  footer.className = 'footer-note';
  footer.textContent = 'Carrega num lugar do mapa para explorar a cena em ecrã inteiro e recuperar uma estrela.';
  wrap.append(footer);
  mount(wrap);
}

function locationView(i){
  current = i; screen = 'location'; resetKeyNav();
  const root = document.createElement('section');
  root.className = 'scene';
  root.style.backgroundImage = `url('${locations[i].image}')`;
  root.append(topbar('Mapa', mapView, names[i]));
  const inner = document.createElement('div');
  inner.className = 'scene-inner';
  const card = document.createElement('div');
  card.className = 'quest-card soft-card organic';
  card.innerHTML = `
    <div class="dialogue-tag">
      <div class="avatar"><img src="assets/familia.png" alt="Família"></div>
      <div>
        <div class="loc-eyebrow">${esc(cities[i])}</div>
        <div>${esc(content.dialogues[i])}</div>
      </div>
    </div>
    <div id="game"></div>
    <div class="status" id="status"></div>`;
  inner.append(card); root.append(inner); mount(root);
  runGame(i);
}

function status(msg=''){ $('#status').textContent = msg; }
function game(){ return $('#game'); }
function win(){
  if(!done.includes(current)) done.push(current);
  done.sort((a,b)=>a-b);
  save('vale-romantico-stars', done);
  status(content.rewards[current]);
  const box = game();
  const nxt = document.createElement('div');
  nxt.className = 'actions';
  nxt.style.justifyContent = 'flex-start';
  nxt.style.marginTop = '1rem';
  nxt.append(btn(done.length===6?'Ver final da aventura':'Voltar ao mapa ✦', ()=> done.length===6 ? finale() : mapView()));
  box.append(nxt);
}

function askQuestion(question, answers, onOk){
  const form = document.createElement('form');
  form.innerHTML = `
    <div class="game-box">
      <p>${esc(question)}</p>
      <div class="form-line">
        <input type="text" required autocomplete="off" aria-label="Resposta" placeholder="Escreve a resposta aqui">
        <button>Confirmar</button>
      </div>
    </div>`;
  form.onsubmit = e => {
    e.preventDefault();
    const value = form.querySelector('input').value;
    if(String(answers).split('|').map(norm).includes(norm(value))){ status(''); onOk(); }
    else status('Ainda não é essa a resposta. Tenta outra vez.');
  };
  game().append(form);
}

function lanternChallenge(){
  game().innerHTML = `
    <h2>Praça das Lanternas</h2>
    <p>Uma das lanternas da praça guarda a primeira estrela. Só se ilumina quando encontrares a resposta certa.</p>`;
  askQuestion(content.q1, content.a1, win);
}

function bakeryChallenge(){
  game().innerHTML = `
    <h2>Confeitaria dos Desejos</h2>
    <p>Os doces de Natal escondem uma memória vossa. Descobre em que mês estiveram em Évora para libertar a estrela.</p>`;
  askQuestion(content.q3, content.a3, win);
}

function forestChallenge(){
  let x=0,y=0,key=false;
  const grid = ['..#....#K','##.#.##.#','..#.#....','.#.#.###.','.#...#...','.###.#.#.','.....#.#.','###.##.#.','....#...E'];
  game().innerHTML = `
    <h2>Floresta Nevada</h2>
    <p>Guia a família pela floresta: encontra a chave mágica e depois chega à estrela. Podes usar as setas do teclado ou os botões.</p>
    <div class="maze" id="maze"></div>
    <div class="actions" id="moves"></div>`;
  const draw = ()=>{
    $('#maze').innerHTML = grid.flatMap((row,j)=> [...row].map((c,i)=> `<div class="cell ${c==='#'?'wall':''} ${i===x&&j===y?'player':''}">${i===x&&j===y?'●':(c==='K'&&!key?'⚿':c==='E'?'★':'')}</div>`)).join('');
  };
  const move = (dx,dy)=>{
    const target = grid[y+dy]?.[x+dx];
    if(!target || target==='#') return;
    x+=dx; y+=dy;
    if(grid[y][x]==='K' && !key){ key=true; status('Encontraste a chave mágica!'); }
    if(grid[y][x]==='E'){
      if(key) return win();
      status('A estrela está aqui, mas ainda precisas da chave.');
    }
    draw();
  };
  [['↑',0,-1],['←',-1,0],['↓',0,1],['→',1,0]].forEach(([label,dx,dy])=> $('#moves').append(btn(label, ()=> move(dx,dy))));
  document.onkeydown = e => {
    if(screen !== 'location' || current !== 2) return;
    const map = {ArrowUp:[0,-1], ArrowLeft:[-1,0], ArrowDown:[0,1], ArrowRight:[1,0]};
    if(map[e.key]){ e.preventDefault(); move(...map[e.key]); }
  };
  draw();
}

function bridgeChallenge(){
  game().innerHTML = `
    <h2>Ponte da Aurora</h2>
    <p>A ponte só fica completa quando a memória certa é recordada. Recupera mais uma estrela respondendo corretamente.</p>`;
  askQuestion(content.q4, content.a4, win);
}

function clockChallenge(){
  let seen = new Set();
  const clues = [
    'Carta: o primeiro algarismo é o número de filhos.',
    'Engrenagem: o segundo algarismo é o dobro do primeiro.',
    'Relógio: o terceiro algarismo é a diferença entre o segundo e o primeiro.',
    'Cofre: o último algarismo é o número de estrelas perdidas.'
  ];
  game().innerHTML = `
    <h2>Torre dos Sinos</h2>
    <p>Explora os objetos para descobrir o código do relógio mágico.</p>
    <div class="object-buttons" id="objects"></div>
    <div id="notes"></div>`;
  ['Carta','Engrenagem','Relógio','Cofre'].forEach((name,i)=>{
    $('#objects').append(btn(name, ()=>{
      if(seen.has(i)) return;
      seen.add(i);
      const clue = document.createElement('div');
      clue.className = 'clue';
      clue.textContent = clues[i];
      $('#notes').append(clue);
    }));
  });
  askQuestion('Qual é o código de quatro algarismos?', '2426', ()=>{
    if(seen.size === 4) win();
    else status('Antes de confirmar o código, descobre as quatro pistas.');
  });
}

function finalPuzzleChallenge(){
  let arr = Array.from({length:16}, (_,i)=>i);
  for(let i=arr.length-1; i>0; i--){ const j = Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
  if(arr.every((n,i)=>n===i)) [arr[0],arr[1]] = [arr[1],arr[0]];
  let selected = -1;
  game().innerHTML = `
    <h2>Árvore da Esperança</h2>
    <p>Reconstrói esta memória trocando as peças da fotografia. Quando a imagem ficar certa, responde à última pergunta.</p>
    <div class="puzzle" id="puzzle"></div>`;
  const draw = ()=>{
    $('#puzzle').innerHTML = '';
    arr.forEach((n,i)=>{
      const b = document.createElement('button');
      b.className = 'tile'+(selected===i?' selected':'');
      b.style.backgroundPosition = `${(n%4)*100/3}% ${Math.floor(n/4)*100/3}%`;
      b.setAttribute('aria-label', 'Peça ' + (i+1));
      b.onclick = ()=>{
        if(selected<0){ selected=i; draw(); return; }
        [arr[selected],arr[i]]=[arr[i],arr[selected]];
        selected=-1;
        if(arr.every((n,j)=>n===j)){
          game().innerHTML = `<img class="memory-photo" src="assets/foto.webp" alt="Fotografia do casal">`;
          askQuestion(content.q2, content.a2, win);
        }else draw();
      };
      $('#puzzle').append(b);
    });
  };
  draw();
}

function runGame(i){
  status('');
  [lanternChallenge,bakeryChallenge,forestChallenge,bridgeChallenge,clockChallenge,finalPuzzleChallenge][i]();
}

function finale(){
  screen = 'final'; resetKeyNav();
  const wrap = document.createElement('section');
  wrap.className = 'final-wrap';
  wrap.append(topbar('Mapa', mapView, 'O Natal voltou a brilhar'));
  const card = document.createElement('div');
  card.className = 'final-card';
  card.innerHTML = `
    <div class="paper organic center">
      <div class="eyebrow">Seis estrelas reunidas</div>
      <h2>Feliz Natal, meu amor</h2>
      <p>Com as seis estrelas novamente no seu lugar, a árvore encantada voltou a brilhar e o relógio da aldeia chegou finalmente à meia-noite. A magia acordou — mas a verdade é que ela esteve sempre em vocês.</p>
      <div class="final-photos">
        <img src="assets/memoria1.webp" alt="Beatriz e Pedro a beijarem-se">
        <img src="assets/memoria2.webp" alt="Beatriz e Pedro num momento divertido">
      </div>
      ${content.letter.split(/\n\n+/).map(p=>`<p>${esc(p)}</p>`).join('')}
      <div class="actions"><button id="backMap">Voltar ao vale ✦</button></div>
    </div>`;
  wrap.append(card);
  mount(wrap);
  $('#backMap').onclick = mapView;
}

function editor(){
  screen = 'editor'; resetKeyNav();
  const wrap = document.createElement('section');
  wrap.className = 'editor-wrap';
  wrap.append(topbar('Início', home, 'Personalizar o presente'));
  const card = document.createElement('div');
  card.className = 'editor-card soft-card organic';
  const fields = [
    ['intro','História inicial'], ['letter','Carta final'],
    ['q1','Pergunta 1'], ['a1','Resposta(s) 1'],
    ['q3','Pergunta 2'], ['a3','Resposta(s) 2'],
    ['q4','Pergunta 3'], ['a4','Resposta(s) 3'],
    ['q2','Pergunta final'], ['a2','Resposta final'],
    ...names.flatMap((n,i)=>([[`dialogues.${i}`,`${n} — fala`],[`rewards.${i}`,`${n} — recompensa`]]))
  ];
  card.innerHTML = `<div style="padding:1.2rem"><h2>Editar textos</h2><p>Podes abrir o site com <b>?editar=1</b> no final do link para esta área aparecer. Depois podes guardar e exportar o ficheiro <b>content.js</b>.</p><form id="editForm" class="editor-grid"></form><div class="actions" id="editActions"></div></div>`;
  wrap.append(card); mount(wrap);
  const form = $('#editForm');
  fields.forEach(([key,label])=>{
    const div = document.createElement('label');
    div.textContent = label;
    const [a,b] = key.split('.');
    const textarea = document.createElement('textarea');
    textarea.name = key;
    textarea.value = b==null ? content[a] : content[a][b];
    div.append(textarea); form.append(div);
  });
  function collect(){
    const next = JSON.parse(JSON.stringify(content));
    new FormData(form).forEach((value,key)=>{
      const [a,b] = key.split('.');
      if(b==null) next[a] = value;
      else next[a][b] = value;
    });
    content = next;
    save('vale-romantico-content', next);
  }
  $('#editActions').append(
    btn('Guardar e pré-visualizar', ()=>{ collect(); story(); }),
    btn('Exportar content.js', ()=>{
      collect();
      const blob = new Blob(['const ORIGINAL = ' + JSON.stringify(content, null, 2) + ';'], {type:'text/javascript'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'content.js'; a.click();
    }),
    btn('Voltar', home)
  );
}

home();
