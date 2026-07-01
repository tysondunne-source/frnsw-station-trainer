(function () {
  'use strict';

  const stations = window.STATIONS || [];
  let pool = [];
  let current = null;
  let currentDirection = 'numberToName';
  let seqIndex = 0;
  let deferredPrompt = null;
  let stats = { total: 0, correct: 0, missed: 0, weak: {} };

  const $ = (id) => document.getElementById(id);
  const numberValue = (s) => parseInt(s.num, 10);

  function getRange() {
    let from = parseInt($('fromNo').value || '1', 10);
    let to = parseInt($('toNo').value || '20', 10);
    if (Number.isNaN(from)) from = 1;
    if (Number.isNaN(to)) to = 20;
    if (from > to) [from, to] = [to, from];
    return { from, to };
  }

  function buildPool() {
    const { from, to } = getRange();
    pool = stations.filter((s) => numberValue(s) >= from && numberValue(s) <= to);
    $('rangeInfo').textContent = pool.length
      ? `${pool.length} allocated stations in range ${String(from).padStart(3, '0')}-${String(to).padStart(3, '0')}.`
      : `No allocated stations in range ${String(from).padStart(3, '0')}-${String(to).padStart(3, '0')}.`;
    renderCheat();
  }

  function renderCheat() {
    const list = pool.length ? pool : stations;
    $('cheatList').innerHTML = list
      .map((s) => `<div class="cheat-item"><strong>${s.num}</strong><span>${s.name}</span></div>`)
      .join('');
  }

  function chooseDirection() {
    const direction = $('direction').value;
    if (direction === 'mixed') return Math.random() < 0.5 ? 'numberToName' : 'nameToNumber';
    return direction;
  }

  function chooseStation() {
    if (!pool.length) return null;
    const order = $('order').value;
    if (order === 'sequential') {
      const station = pool[seqIndex % pool.length];
      seqIndex += 1;
      return station;
    }
    if (order === 'weak') {
      const weighted = [];
      pool.forEach((station) => {
        const weight = 1 + Math.min(8, stats.weak[station.num] || 0);
        for (let i = 0; i < weight; i += 1) weighted.push(station);
      });
      return weighted[Math.floor(Math.random() * weighted.length)];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function setButtons(check, got, missed, next) {
    $('checkBtn').disabled = !check;
    $('gotBtn').disabled = !got;
    $('missBtn').disabled = !missed;
    $('nextBtn').disabled = !next;
  }

  function showQuestion() {
    current = chooseStation();
    if (!current) {
      $('cardMode').textContent = 'No stations';
      $('prompt').textContent = 'Change range';
      $('answer').textContent = '';
      $('hint').textContent = 'Try a larger range.';
      setButtons(false, false, false, false);
      return;
    }

    currentDirection = chooseDirection();
    $('cardMode').textContent = currentDirection === 'numberToName' ? 'Number to station' : 'Station to number';
    $('prompt').textContent = currentDirection === 'numberToName' ? current.num : current.name;
    $('answer').textContent = '';
    $('hint').textContent = 'Think of the answer, then tap Check answer.';
    setButtons(true, false, false, false);
  }

  function checkAnswer() {
    if (!current) return;
    $('answer').textContent = currentDirection === 'numberToName' ? current.name : current.num;
    $('hint').textContent = 'Mark it or go straight to the next question.';
    setButtons(false, true, true, true);
  }

  function mark(result) {
    if (!current) return;
    stats.total += 1;
    if (result === 'correct') {
      stats.correct += 1;
      stats.weak[current.num] = Math.max(0, (stats.weak[current.num] || 0) - 1);
    } else {
      stats.missed += 1;
      stats.weak[current.num] = (stats.weak[current.num] || 0) + 1;
    }
    updateStats();
    setButtons(false, false, false, true);
  }

  function updateStats() {
    $('total').textContent = stats.total;
    $('correct').textContent = stats.correct;
    $('missed').textContent = stats.missed;
    $('accuracy').textContent = stats.total ? `${Math.round((stats.correct / stats.total) * 100)}%` : '0%';
    try { localStorage.setItem('frnswStationTrainerStats', JSON.stringify(stats)); } catch (e) {}
  }

  function loadStats() {
    try {
      const saved = JSON.parse(localStorage.getItem('frnswStationTrainerStats'));
      if (saved && typeof saved === 'object') stats = saved;
    } catch (e) {}
    updateStats();
  }

  function resetStats() {
    stats = { total: 0, correct: 0, missed: 0, weak: {} };
    updateStats();
  }

  function bindEvents() {
    $('startBtn').addEventListener('click', () => { buildPool(); seqIndex = 0; showQuestion(); });
    $('checkBtn').addEventListener('click', checkAnswer);
    $('gotBtn').addEventListener('click', () => mark('correct'));
    $('missBtn').addEventListener('click', () => mark('missed'));
    $('nextBtn').addEventListener('click', showQuestion);
    $('resetBtn').addEventListener('click', resetStats);
    ['fromNo', 'toNo'].forEach((id) => $(id).addEventListener('input', buildPool));
    document.querySelectorAll('[data-range]').forEach((button) => {
      button.addEventListener('click', () => {
        const [from, to] = button.dataset.range.split('-');
        $('fromNo').value = from;
        $('toNo').value = to;
        buildPool();
      });
    });
  }

  function setupInstallButton() {
    const installBtn = $('installBtn');
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      installBtn.hidden = false;
    });
    installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installBtn.hidden = true;
    });
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }

  bindEvents();
  setupInstallButton();
  loadStats();
  buildPool();
}());
