// Data model: rows mapped to the three correct columns
const rows = [
  { id: 'organelles', text: 'Organelles', answers: {
    prokaryotic: 'Few organelles.\nNo membrane-bound organelles and no mitochondria',
    'euk-animal': 'Many organelles\nMembrane bound including mitochondria',
    'euk-plant': 'Many organelles\nMembrane bound including mitochondria'
  }},
  { id: 'cell-size', text: 'Cell size', answers: {
    prokaryotic: 'Extremely small\n(less than 2µm in diameter)',
    'euk-animal': 'Larger (10-100µm in diameter)',
    'euk-plant': 'Larger (10-100µm in diameter)'
  }},
  { id: 'dna-structure', text: 'DNA structure', answers: {
    prokaryotic: 'Single nucleoid circular DNA strand and many smaller circular plasmids',
    'euk-animal': 'Many linear/chromosomal DNA fragments',
    'euk-plant': 'Many linear/chromosomal DNA fragments'
  }},
  { id: 'dna-replication', text: 'DNA replication', answers: {
    prokaryotic: 'Single origin',
    'euk-animal': 'Many origins of replication',
    'euk-plant': 'Many origins of replication'
  }},
  { id: 'cell-wall', text: 'Cell wall structure', answers: {
    prokaryotic: 'Many of peptidoglycan',
    'euk-animal': 'No present',
    'euk-plant': 'Made of cellulose'
  }},
  { id: 'growth', text: 'Growth rate/division', answers: {
    prokaryotic: 'Division by binary fission up to every 20 minutes',
    'euk-animal': 'By mitosis every 12-24 hours',
    'euk-plant': 'By mitosis every 12-24 hours'
  }},
  { id: 'organism-type', text: 'Organism type (unicellular or multicellular)', answers: {
    prokaryotic: 'Unicellular\n(but can form colonies)',
    'euk-animal': 'Multicellular',
    'euk-plant': 'Multicellular'
  }},
  { id: 'ribosomes', text: 'Ribosomes', answers: {
    prokaryotic: 'Small (70s)',
    'euk-animal': 'Large (80s)',
    'euk-plant': 'Large (80s)'
  }}
];

const allCards = [];
rows.forEach(row => {
  // push three cards per row, each with the column key it belongs to
  Object.entries(row.answers).forEach(([col, text]) => {
    allCards.push({ id: `${row.id}__${col}`, rowId: row.id, col, text });
  });
});

const cardsEl = document.getElementById('cards');
const gridEl = document.getElementById('grid');

// cell types order and keys
const cellTypes = [
  { key: 'prokaryotic', label: 'Prokaryotic' },
  { key: 'euk-animal', label: 'Eukaryotic (Animal)' },
  { key: 'euk-plant', label: 'Eukaryotic (Plant)' }
];

let dropzones = [];
const checkBtn = document.getElementById('checkBtn');
const resetBtn = document.getElementById('resetBtn');
const showBtn = document.getElementById('showBtn');
const scoreEl = document.getElementById('score');
const poolEl = document.getElementById('pool');

let dragEl = null;

function shuffle(a){
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];
  }
}

function renderPool(){
  cardsEl.innerHTML = '';
  const pool = [...allCards];
  shuffle(pool);
  pool.forEach(card => {
    const div = document.createElement('div');
    div.className = 'card';
    div.draggable = true;
    div.id = card.id;
    div.dataset.rowId = card.rowId;
    div.dataset.col = card.col;
    div.textContent = card.text;
    addDragListeners(div);
    cardsEl.appendChild(div);
  });
  updatePoolVisibility();
}

function renderGrid(){
  gridEl.innerHTML = '';
  // header row: empty label + column titles
  const emptyHeader = document.createElement('div'); emptyHeader.className='header'; gridEl.appendChild(emptyHeader);
  cellTypes.forEach(ct=>{ const h=document.createElement('div'); h.className='header'; h.innerHTML=`<strong>${ct.label}</strong>`; gridEl.appendChild(h); });

  rows.forEach(row=>{
    // label cell
    const label = document.createElement('div'); label.className='row-label'; label.textContent = row.text; gridEl.appendChild(label);
    // one dropzone per cell type for this row
    cellTypes.forEach(ct=>{
      const dz = document.createElement('div');
      dz.className = 'row-drop';
      dz.dataset.col = ct.key;
      dz.dataset.rowId = row.id;
      addDropListeners(dz);
      gridEl.appendChild(dz);
      dropzones.push(dz);
    });
  });
}

function addDragListeners(el){
  // mouse / native drag support
  el.addEventListener('dragstart', e=>{
    dragEl = el;
    el.classList.add('dragging');
    e.dataTransfer.setData('text/plain', el.id);
    e.dataTransfer.effectAllowed = 'move';
  });
  el.addEventListener('dragend', ()=>{ 
    dragEl=null; 
    el.classList.remove('dragging'); 
  });

  // pointer/touch based drag for mobile and tablet
  let pointerState = null;
  let ghost = null;

  el.addEventListener('pointerdown', e=>{
    // only handle primary touch/pointer
    if(e.button && e.button !== 0) return;
    el.setPointerCapture(e.pointerId);
    pointerState = { id: e.pointerId, startX: e.clientX, startY: e.clientY };
    // show original as active while dragging and create a ghost element that follows the finger
    el.classList.add('dragging');
    // remove any previous over highlights
    document.querySelectorAll('.row-drop.over').forEach(z=>z.classList.remove('over'));
    // create ghost element
    ghost = el.cloneNode(true);
    ghost.style.position = 'fixed';
    ghost.style.left = `${e.clientX - 20}px`;
    ghost.style.top = `${e.clientY - 20}px`;
    ghost.style.pointerEvents = 'none';
    ghost.style.opacity = '0.9';
    ghost.classList.add('dragging');
    document.body.appendChild(ghost);
  });

  el.addEventListener('pointermove', e=>{
    if(!pointerState || e.pointerId !== pointerState.id) return;
    if(ghost){
      ghost.style.left = `${e.clientX - 20}px`;
      ghost.style.top = `${e.clientY - 20}px`;
    }
    // highlight dropzone under pointer
    const under = document.elementFromPoint(e.clientX, e.clientY);
    document.querySelectorAll('.row-drop.over').forEach(z=>z.classList.remove('over'));
    if(under){
      const dz = under.closest('.row-drop');
      if(dz) dz.classList.add('over');
    }
  });

  el.addEventListener('pointerup', e=>{
    if(!pointerState || e.pointerId !== pointerState.id) return;
    try{ el.releasePointerCapture(e.pointerId); }catch(_){ }
    pointerState = null;
    // drop to the dropzone under the pointer
    const under = document.elementFromPoint(e.clientX, e.clientY);
    if(under){
      const dz = under.closest('.row-drop');
      if(dz){ dz.appendChild(el); }
    }
    if(ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
    ghost = null;
    // restore original visibility and remove dragging class
    el.classList.remove('dragging');
    document.querySelectorAll('.row-drop.over').forEach(z=>z.classList.remove('over'));
    updatePoolVisibility();
  });

  el.addEventListener('pointercancel', e=>{
    // cleanup if pointer is cancelled
    if(pointerState && e.pointerId===pointerState.id){
      pointerState = null;
      try{ el.releasePointerCapture(e.pointerId); }catch(_){ }
      if(ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      ghost = null;
      el.classList.remove('dragging');
      document.querySelectorAll('.row-drop.over').forEach(z=>z.classList.remove('over'));
    }
  });
}

function addDropListeners(zone){
  zone.addEventListener('dragover', e=>{ e.preventDefault(); e.dataTransfer.dropEffect='move'; zone.classList.add('over'); });
  zone.addEventListener('dragleave', ()=>{ zone.classList.remove('over'); });
  zone.addEventListener('drop', e=>{
    e.preventDefault(); zone.classList.remove('over');
    const id = e.dataTransfer.getData('text/plain');
    const card = document.getElementById(id);
    if(!card) return;
    // append card to this zone
    zone.appendChild(card);
    updatePoolVisibility();
  });
}

function clearHighlights(){
  document.querySelectorAll('.card').forEach(c=>{ c.classList.remove('correct','incorrect'); });
}

function checkAnswers(){
  clearHighlights();
  let total=0, correct=0;
  const eukCols = new Set(['euk-animal','euk-plant']);
  const interchangeableRows = new Set(['ribosomes','dna-structure']);
  rows.forEach(row=>{
    cellTypes.forEach(ct=>{
      total++;
      const zone = document.querySelector(`.row-drop[data-col="${ct.key}"][data-row-id="${row.id}"]`);
      if(!zone) return;
      // find any card in zone (only one expected)
      const card = Array.from(zone.children).find(ch => ch.dataset.rowId===row.id);
      if(card){
        let isCorrect = false;
        if (interchangeableRows.has(row.id) && eukCols.has(ct.key)) {
          // For Ribosomes and DNA structure rows, allow either eukaryotic card in either euk column
          isCorrect = eukCols.has(card.dataset.col);
        } else {
          isCorrect = (card.dataset.col === ct.key);
        }
        if(isCorrect){ card.classList.add('correct'); correct++; }
        else { card.classList.add('incorrect'); }
      }
    });
  });
  scoreEl.textContent = `Score: ${correct}/${total}`;
}

function resetGame(){
  clearHighlights();
  // move all cards back to pool
  const pool = document.getElementById('cards');
  allCards.forEach(c=>{
    const el = document.getElementById(c.id);
    if(el) pool.appendChild(el);
  });
  scoreEl.textContent = '';
  updatePoolVisibility();
}

function showAnswers(){
  // place correct card for each row into each column
  clearHighlights();
  const eukCols = new Set(['euk-animal','euk-plant']);
  const interchangeableRows = new Set(['ribosomes','dna-structure']);
  rows.forEach(row=>{
    if(interchangeableRows.has(row.id)){
      // For these rows, allow either euk card in either euk column
      const animalId = `${row.id}__euk-animal`;
      const plantId = `${row.id}__euk-plant`;
      const animalEl = document.getElementById(animalId);
      const plantEl = document.getElementById(plantId);
      // place one in each euk column for clarity
      const animalZone = document.querySelector(`.row-drop[data-col="euk-animal"][data-row-id="${row.id}"]`);
      const plantZone = document.querySelector(`.row-drop[data-col="euk-plant"][data-row-id="${row.id}"]`);
      if(animalEl && animalZone) animalZone.appendChild(animalEl);
      if(plantEl && plantZone) plantZone.appendChild(plantEl);
      if(animalEl) animalEl.classList.add('correct');
      if(plantEl) plantEl.classList.add('correct');
      // prok card still goes to prokaryotic column
      const prokZone = document.querySelector(`.row-drop[data-col="prokaryotic"][data-row-id="${row.id}"]`);
      const prokEl = document.getElementById(`${row.id}__prokaryotic`);
      if(prokEl && prokZone) prokZone.appendChild(prokEl);
      if(prokEl) prokEl.classList.add('correct');
    } else {
      cellTypes.forEach(ct=>{
        const zone = document.querySelector(`.row-drop[data-col="${ct.key}"][data-row-id="${row.id}"]`);
        const id = `${row.id}__${ct.key}`;
        const el = document.getElementById(id);
        if(el && zone) zone.appendChild(el);
        if(el) el.classList.add('correct');
      });
    }
  });
  const total = rows.length * cellTypes.length;
  scoreEl.textContent = `Score: ${total}/${total}`;
  updatePoolVisibility();
}

checkBtn.addEventListener('click', checkAnswers);
resetBtn.addEventListener('click', ()=>{ resetGame(); renderPool(); });
showBtn.addEventListener('click', showAnswers);

// initial render
renderGrid();
renderPool();

function updatePoolVisibility(){
  if(!poolEl || !cardsEl) return;
  const isEmpty = cardsEl.children.length === 0;
  poolEl.classList.toggle('is-empty', isEmpty);
}
