const PLAYERS = 5;
const FESTIVE_MULTIPLIER = 8;
const FULL_MULTIPLIER = 10;
const translations = {
  pl: {
    documentTitle: 'Holiday Hills — Arkusz wyników',
    save: 'Zapisz',
    clear: 'Wyczyść arkusz',
    print: 'Drukuj',
    languageSelector: 'Wybór języka',
    scorecard: 'ARKUSZ WYNIKÓW',
    festive: 'Ozdoby',
    full: 'Prezenty',
    dicePresents: 'Kości i prezenty',
    objectiveCards: 'Karty celów',
    bonus: 'Bonus',
    total: 'SUMA',
    noWinner: 'Wpisz wyniki, aby obliczyć zwycięzcę.',
    winner: 'Prowadzi / wygrywa Gracz {player} ({score} pkt)',
    tie: 'Remis: Gracze {players} ({score} pkt)'
  },
  en: {
    documentTitle: 'Holiday Hills — Scorecard',
    save: 'Save',
    clear: 'Clear sheet',
    print: 'Print',
    languageSelector: 'Language selection',
    scorecard: 'SCORECARD',
    festive: 'Festive',
    full: 'Full',
    dicePresents: 'Dice Presents',
    objectiveCards: 'Objective Cards',
    bonus: 'Bonus',
    total: 'TOTAL',
    noWinner: 'Enter scores to find the winner.',
    winner: 'Player {player} is leading / wins ({score} pts)',
    tie: 'Tie: Players {players} ({score} pts)'
  }
};
let currentLanguage = 'pl';
const languageButtons = document.querySelectorAll('.language-button');

function translate(key, values = {}) {
  return translations[currentLanguage][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

function applyLanguage(language) {
  currentLanguage = language;
  document.documentElement.lang = language;
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = translate(element.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach(element => {
    element.setAttribute('aria-label', translate(element.dataset.i18nAriaLabel));
  });
  languageButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
}


const treeIcon = (type) => {
  const ornaments = type === 'festive' ? `
    <g stroke="#2b2d30" stroke-width="0.8">
      <circle cx="18" cy="12" r="3" fill="#c9463c"/>
      <circle cx="24" cy="19" r="3" fill="#d8a24a"/>
      <circle cx="15" cy="25" r="3" fill="#4c86a8"/>
      <circle cx="27" cy="27" r="3" fill="#f7f4ef"/>
    </g>` : '';
  const gifts = type === 'full' ? `
    <g stroke="#2b2d30" stroke-width="1">
      <rect x="4" y="32" width="13" height="8" rx="1" fill="#c9463c"/>
      <path d="M10.5 32v8M8 32c-2-2 0-3 2.5 0 2.5-3 4.5-1 2.5 0" fill="none"/>
      <rect x="23" y="32" width="13" height="8" rx="1" fill="#d8a24a"/>
      <path d="M29.5 32v8M27 32c-2-2 0-3 2.5 0 2.5-3 4.5-1 2.5 0" fill="none"/>
    </g>` : '';

  return `
    <svg class="icon-svg tree-icon" viewBox="0 0 40 40">
      <polygon points="20,4 9,19 15,19 7,31 33,31 25,19 31,19"
        fill="${type === 'full' ? '#3c6e47' : '#d5dfd8'}" stroke="#2b2d30" stroke-width="2"/>
      <rect x="17" y="31" width="6" height="6" fill="#6c4632" stroke="#2b2d30" stroke-width="1.8"/>
      ${ornaments}
      ${gifts}
    </svg>`;
};

const presentsIcon = () => `
  <svg class="icon-svg" viewBox="0 0 40 40">
    <rect x="9" y="7" width="12" height="10" rx="2" fill="#c9463c" stroke="#2b2d30" stroke-width="1.6"/>
    <rect x="21" y="15" width="12" height="10" rx="2" fill="#4c86a8" stroke="#2b2d30" stroke-width="1.6"/>
    <rect x="8" y="24" width="13" height="10" rx="2" fill="#d8a24a" stroke="#2b2d30" stroke-width="1.6"/>
  </svg>`;

const cardIcon = () => `
  <svg class="icon-svg" viewBox="0 0 40 40">
    <rect x="11" y="7" width="18" height="26" rx="3" fill="#2f353a" stroke="#2b2d30" stroke-width="2"/>
    <rect x="14" y="10" width="12" height="20" rx="1.5" fill="#f7f4ef"/>
  </svg>`;

const trophyIcon = () => `
  <svg class="icon-svg" viewBox="0 0 40 40">
    <path d="M12 9h16v7a8 8 0 0 1-16 0V9z" fill="#d8a24a" stroke="#2b2d30" stroke-width="2"/>
    <rect x="18" y="24" width="4" height="6" fill="#b98632"/>
    <rect x="13" y="30" width="14" height="4" rx="1.5" fill="#6c4632" stroke="#2b2d30" stroke-width="1.6"/>
  </svg>`;

function makeInput(id, compact = false) {
  const inp = document.createElement('input');
  inp.type = 'number';
  inp.inputMode = 'numeric';
  inp.className = `score ${compact ? 'compact' : ''}`;
  inp.dataset.id = id;
  inp.addEventListener('input', recalculate);
  return inp;
}

function makeMultiplierValue(id, multiplier) {
  const value = document.createElement('span');
  value.className = 'multiplier-value';
  value.id = id;
  value.textContent = `×${multiplier}: 0`;
  return value;
}

function buildGrid() {
  const grid = document.getElementById('grid');
  grid.innerHTML = '';

  // 1. FESTIVE
  const festiveSec = document.createElement('div');
  festiveSec.className = 'section';
  festiveSec.innerHTML = `<div class="label-col"><span class="label-text" data-i18n="festive">Ozdoby</span>${treeIcon('festive')}</div>`;
  for (let p = 0; p < PLAYERS; p++) {
    const col = document.createElement('div');
    col.className = 'player-col';
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.appendChild(makeInput(`festive-${p}`));
    col.appendChild(slot);
    col.appendChild(makeMultiplierValue(`festive-value-${p}`, FESTIVE_MULTIPLIER));
    festiveSec.appendChild(col);
  }
  grid.appendChild(festiveSec);

  // 2. FULL
  const fullSec = document.createElement('div');
  fullSec.className = 'section';
  fullSec.innerHTML = `<div class="label-col"><span class="label-text" data-i18n="full">Prezenty</span>${treeIcon('full')}</div>`;
  for (let p = 0; p < PLAYERS; p++) {
    const col = document.createElement('div');
    col.className = 'player-col';
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.appendChild(makeInput(`full-${p}`));
    col.appendChild(slot);
    col.appendChild(makeMultiplierValue(`full-value-${p}`, FULL_MULTIPLIER));
    fullSec.appendChild(col);
  }
  grid.appendChild(fullSec);

  // 3. DICE PRESENTS
  const diceSec = document.createElement('div');
  diceSec.className = 'section';
  diceSec.innerHTML = `<div class="label-col"><span class="label-text" data-i18n="dicePresents">Kości i prezenty</span>${presentsIcon()}</div>`;
  for (let p = 0; p < PLAYERS; p++) {
    const col = document.createElement('div');
    col.className = 'player-col';

    const pair = document.createElement('div');
    pair.className = 'pair-row';
    for (let k = 0; k < 2; k++) {
      const s = document.createElement('div');
      s.className = 'slot small';
      s.appendChild(makeInput(`dice-pair-${p}-${k}`, true));
      pair.appendChild(s);
    }
    col.appendChild(pair);

    for (let r = 0; r < 6; r++) {
      const pairRow = document.createElement('div');
      pairRow.className = 'pair-row';
      const s1 = document.createElement('div');
      s1.className = 'slot small';
      s1.appendChild(makeInput(`dice-r${r}-${p}-a`, true));
      const s2 = document.createElement('div');
      s2.className = 'slot small';
      s2.appendChild(makeInput(`dice-r${r}-${p}-b`, true));
      pairRow.appendChild(s1);
      pairRow.appendChild(s2);
      col.appendChild(pairRow);
    }

    const sumSlot = document.createElement('div');
    sumSlot.className = 'slot';
    sumSlot.innerHTML = `<span class="auto-sum" id="dice-sum-${p}">0</span>`;
    col.appendChild(sumSlot);

    diceSec.appendChild(col);
  }
  grid.appendChild(diceSec);

  // 4. OBJECTIVE CARDS
  const objSec = document.createElement('div');
  objSec.className = 'section';
  objSec.innerHTML = `<div class="label-col"><span class="label-text" data-i18n="objectiveCards">Karty celów</span>${cardIcon()}</div>`;
  for (let p = 0; p < PLAYERS; p++) {
    const col = document.createElement('div');
    col.className = 'player-col';

    for (let r = 0; r < 3; r++) {
      const row = document.createElement('div');
      row.className = 'pair-row';
      const s1 = document.createElement('div');
      s1.className = 'slot small';
      s1.appendChild(makeInput(`obj-r${r}-${p}-a`, true));
      const s2 = document.createElement('div');
      s2.className = 'slot small';
      s2.appendChild(makeInput(`obj-r${r}-${p}-b`, true));
      row.appendChild(s1);
      row.appendChild(s2);
      col.appendChild(row);
    }

    const sumSlot = document.createElement('div');
    sumSlot.className = 'slot';
    sumSlot.innerHTML = `<span class="auto-sum" id="obj-sum-${p}">0</span>`;
    col.appendChild(sumSlot);

    objSec.appendChild(col);
  }
  grid.appendChild(objSec);

  // 5. BONUS
  const bonusSec = document.createElement('div');
  bonusSec.className = 'section';
  bonusSec.innerHTML = `<div class="label-col"><span class="label-text" data-i18n="bonus">Bonus</span>${trophyIcon()}</div>`;
  for (let p = 0; p < PLAYERS; p++) {
    const col = document.createElement('div');
    col.className = 'player-col';
    const row = document.createElement('div');
    row.className = 'pair-row';
    for (let k = 0; k < 2; k++) {
      const s = document.createElement('div');
      s.className = 'slot';
      s.appendChild(makeInput(`bonus-${p}-${k}`, true));
      row.appendChild(s);
    }
    col.appendChild(row);
    bonusSec.appendChild(col);
  }
  grid.appendChild(bonusSec);

  // 6. TOTAL
  const totalSec = document.createElement('div');
  totalSec.className = 'section';
  totalSec.innerHTML = `<div class="label-col"><div class="total-badge" data-i18n="total">SUMA</div></div>`;
  for (let p = 0; p < PLAYERS; p++) {
    const col = document.createElement('div');
    col.className = 'player-col';
    const slot = document.createElement('div');
    slot.className = 'slot total-slot';
    slot.innerHTML = `<span class="total-value" id="total-${p}">0</span>`;
    col.appendChild(slot);
    totalSec.appendChild(col);
  }
  grid.appendChild(totalSec);
}

function val(id) {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (!el || el.value === '') return 0;
  const n = Number(el.value);
  return Number.isFinite(n) ? n : 0;
}

function setVal(id, v) {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) el.value = (v === null || v === undefined) ? '' : v;
}

function recalculate() {
  const totals = [];

  for (let p = 0; p < PLAYERS; p++) {
    const festive = val(`festive-${p}`) * FESTIVE_MULTIPLIER;
    const full = val(`full-${p}`) * FULL_MULTIPLIER;
    document.getElementById(`festive-value-${p}`).textContent = `×${FESTIVE_MULTIPLIER}: ${festive}`;
    document.getElementById(`full-value-${p}`).textContent = `×${FULL_MULTIPLIER}: ${full}`;

    let dice = val(`dice-pair-${p}-0`) + val(`dice-pair-${p}-1`);
    for (let r = 0; r < 6; r++) {
      dice += val(`dice-r${r}-${p}-a`) + val(`dice-r${r}-${p}-b`);
    }
    document.getElementById(`dice-sum-${p}`).textContent = dice;

    let obj = 0;
    for (let r = 0; r < 3; r++) {
      obj += val(`obj-r${r}-${p}-a`) + val(`obj-r${r}-${p}-b`);
    }
    document.getElementById(`obj-sum-${p}`).textContent = obj;

    const bonus = val(`bonus-${p}-0`) + val(`bonus-${p}-1`);
    const total = festive + full + dice + obj + bonus;
    document.getElementById(`total-${p}`).textContent = total;
    totals.push(total);
  }

  updateHouseRanks(totals);

  const maxScore = Math.max(...totals);
  const winners = totals
    .map((t, i) => ({ player: i + 1, t }))
    .filter(x => x.t === maxScore && maxScore > 0);

  const banner = document.getElementById('winnerBanner');
  if (!winners.length) {
    banner.textContent = translate('noWinner');
  } else if (winners.length === 1) {
    banner.textContent = translate('winner', { player: winners[0].player, score: maxScore });
  } else {
    banner.textContent = translate('tie', { players: winners.map(w => w.player).join(', '), score: maxScore });
  }
}

function updateHouseRanks(totals) {
  const houses = document.querySelectorAll('.town-row .house');
  const totalSlots = document.querySelectorAll('.total-slot');
  const medalClasses = ['rank-gold', 'rank-silver', 'rank-bronze'];
  houses.forEach(house => house.classList.remove(...medalClasses));
  totalSlots.forEach(slot => slot.classList.remove(...medalClasses));

  if (Math.max(...totals) <= 0) return;

  totals.forEach((score, player) => {
    const place = totals.filter(otherScore => otherScore > score).length + 1;
    if (place <= medalClasses.length) {
      const medalClass = medalClasses[place - 1];
      houses[player].classList.add(medalClass);
      totalSlots[player].classList.add(medalClass);
    }
  });
}

function clearSheet() {
  document.querySelectorAll('input.score').forEach(inp => inp.value = '');
  localStorage.removeItem('holiday_hills_scores');
  recalculate();
}

function saveToStorage() {
  const data = {};
  document.querySelectorAll('input.score').forEach(inp => {
    data[inp.dataset.id] = inp.value;
  });
  localStorage.setItem('holiday_hills_scores', JSON.stringify(data));
}

function loadFromStorage() {
  const raw = localStorage.getItem('holiday_hills_scores');
  if (!raw) return;
  const data = JSON.parse(raw);
  Object.entries(data).forEach(([id, v]) => setVal(id, v));
}

languageButtons.forEach(button => {
  button.addEventListener('click', () => {
    const language = button.dataset.language;
    if (language !== currentLanguage) {
      applyLanguage(language);
      recalculate();
    }
  });
});

buildGrid();
applyLanguage(currentLanguage);
loadFromStorage();
recalculate();
