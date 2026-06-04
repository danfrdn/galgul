const FLIP_BACK_DELAY = 950;
const CONFETTI_COLORS = ['#8b6f47', '#7a9e7e', '#c8b89a', '#e8c87a', '#b8d4b4', '#d4b896'];

let cards = [];        // { pairId, text, side }
let flipped = [];      // up to 2 card elements currently face-up
let locked = false;    // prevent clicks during check
let moves = 0;
let matchedCount = 0;

async function init() {
  const res = await fetch('/api/cards');
  const data = await res.json();
  const pairs = data.pairs;

  document.getElementById('total').textContent = pairs.length;

  cards = [];
  pairs.forEach(([a, b], i) => {
    cards.push({ pairId: i, text: a, side: 'a' });
    cards.push({ pairId: i, text: b, side: 'b' });
  });

  shuffle(cards);
  moves = 0;
  matchedCount = 0;
  flipped = [];
  locked = false;
  updateStats();

  render();
  document.getElementById('win-overlay').classList.add('hidden');
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

function render() {
  const board = document.getElementById('board');
  board.innerHTML = '';

  cards.forEach((card, idx) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.dataset.idx = idx;
    el.dataset.side = card.side;
    el.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back-face"></div>
        <div class="card-face card-front-face">${escapeHtml(card.text)}</div>
      </div>`;
    el.addEventListener('click', () => onCardClick(el, card));
    board.appendChild(el);
  });
}

function onCardClick(el, card) {
  if (locked) return;
  if (el.classList.contains('matched')) return;

  // Two mismatched cards are showing — any click dismisses them first
  if (flipped.length === 2) {
    const wasOneOfThem = el.classList.contains('flipped');
    flipped[0].el.classList.remove('flipped');
    flipped[1].el.classList.remove('flipped');
    flipped = [];
    if (wasOneOfThem) return; // just dismiss; don't re-flip the same card
  }

  if (el.classList.contains('flipped')) return;

  el.classList.add('flipped');
  flipped.push({ el, card });

  if (flipped.length === 2) {
    moves++;
    updateStats();
    checkMatch();
  }
}

function checkMatch() {
  const [a, b] = flipped;
  const isMatch = a.card.pairId === b.card.pairId;

  if (isMatch) {
    a.el.classList.add('matched');
    b.el.classList.add('matched');
    matchedCount++;
    updateStats();
    burstConfettiAt(a.el, b.el);
    flipped = [];

    if (matchedCount === cards.length / 2) {
      setTimeout(showWin, 600);
    }
  } else {
    // Shake to signal mismatch; cards stay face-up until the next click
    locked = true;
    a.el.classList.add('shake');
    b.el.classList.add('shake');
    setTimeout(() => {
      a.el.classList.remove('shake');
      b.el.classList.remove('shake');
      locked = false;
    }, 420);
  }
}

function updateStats() {
  document.getElementById('moves').textContent = moves;
  document.getElementById('matched').textContent = matchedCount;
}

function burstConfettiAt(elA, elB) {
  [elA, elB].forEach(el => {
    const r = el.getBoundingClientRect();
    const x = (r.left + r.right) / 2 / window.innerWidth;
    const y = (r.top + r.bottom) / 2 / window.innerHeight;
    confetti({ particleCount: 38, spread: 55, startVelocity: 22, origin: { x, y },
               colors: CONFETTI_COLORS, ticks: 160 });
  });
}

function showWin() {
  const totalPairs = cards.length / 2;
  document.getElementById('win-message').textContent =
    `${totalPairs} pairs found in ${moves} move${moves !== 1 ? 's' : ''}.`;
  document.getElementById('win-overlay').classList.remove('hidden');
  bigConfetti();
}

function bigConfetti() {
  const end = Date.now() + 2200;
  (function frame() {
    confetti({ particleCount: 6, angle: 60,  spread: 55, origin: { x: 0 }, colors: CONFETTI_COLORS });
    confetti({ particleCount: 6, angle: 120, spread: 55, origin: { x: 1 }, colors: CONFETTI_COLORS });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

document.getElementById('restart-btn').addEventListener('click', init);
document.getElementById('play-again-btn').addEventListener('click', init);

init();
