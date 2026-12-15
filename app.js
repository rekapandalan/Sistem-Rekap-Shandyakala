/**
 * FRONTEND LOGIC LPBB SANDHYAKALA 2026 — REKAP ANDALAN
 * Tempelkan URL Web App Google Apps Script Anda pada GAS_WEB_APP_URL di bawah ini.
 */
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbz7ATqBu9UmsJ_uinkgWCO-1-NrQHIvjQAQWC91pU5y-sdGPGK4azMQPtHTOzLDog1T/exec';

/* ==================== RUBRIK RESMI FORM LPBB SANDHYAKALA 2026 ==================== */
const RUBRIC = {
  pbb: [
    { name: 'Lari Maju', vals: [15, 18, 21, 24, 27, 30, 33, 36, 39] },
    { name: 'Hadap Serong Kanan Lari Maju', vals: [7, 12, 17, 22, 27, 32, 37, 42, 47] },
    { name: 'Hadap Serong Kiri Henti', vals: [11, 15, 19, 23, 27, 31, 35, 39, 43] },
    { name: '3 Langkah ke Kiri', vals: [12, 15, 18, 21, 24, 27, 30, 33, 36] },
    { name: 'Balik Kanan', vals: [12, 14, 16, 18, 20, 22, 24, 26, 28] },
    { name: 'Langkah Biasa', vals: [12, 15, 18, 21, 24, 27, 30, 33, 36] },
    { name: 'Parade Periksa Kerapian', vals: [14, 19, 24, 29, 34, 39, 44, 49, 54] },
    { name: 'Haluan Kiri', vals: [20, 25, 30, 35, 40, 45, 50, 55, 60] },
    { name: '4 Langkah ke Kanan', vals: [13, 16, 19, 22, 25, 28, 31, 34, 37] },
    { name: '½ Lengan Lencang Kanan', vals: [12, 15, 18, 21, 24, 27, 30, 33, 36] },
    { name: 'Hadap Kiri', vals: [10, 12, 14, 16, 18, 20, 22, 24, 26] },
    { name: 'Lencang Depan', vals: [9, 12, 15, 18, 21, 24, 27, 30, 33] },
    { name: 'Langkah Tegap', vals: [11, 14, 17, 20, 23, 26, 29, 32, 35] },
    { name: 'Ganti Langkah', vals: [11, 15, 19, 23, 27, 31, 35, 39, 43] },
    { name: 'Hormat Kanan', vals: [15, 19, 23, 27, 31, 35, 39, 43, 47] },
    { name: '2x Belok Kiri (Langkah Biasa)', vals: [17, 21, 25, 29, 33, 37, 41, 45, 49] },
    { name: 'Hadap Kiri Maju', vals: [9, 12, 15, 18, 21, 24, 27, 30, 33] },
    { name: 'Bubar', vals: [22, 27, 32, 37, 42, 47, 52, 57, 62] },
    { name: 'Kumpul (Bersaf)', vals: [25, 30, 35, 40, 45, 50, 55, 60, 65] },
    { name: 'Hitung', vals: [6, 8, 10, 12, 14, 16, 18, 20, 22] },
    { name: 'Istirahat di Tempat', vals: [8, 10, 12, 14, 16, 18, 20, 22, 24] }
  ],
  danpasPbb: [
    { name: 'Sikap', vals: [6, 7, 8, 9, 10, 11, 12, 13, 14] },
    { name: 'Artikulasi', vals: [9, 10, 11, 12, 13, 14, 15, 16, 17] },
    { name: 'Kelantangan Suara', vals: [4, 5, 6, 7, 8, 9, 10, 11, 12] },
    { name: 'Intonasi aba-aba', vals: [8, 9, 10, 11, 12, 13, 14, 15, 16] },
    { name: 'Penguasaan materi', vals: [11, 12, 13, 14, 15, 16, 17, 18, 19] },
    { name: 'Penguasaan lapangan', vals: [9, 10, 11, 12, 13, 14, 15, 16, 17] }
  ],
  variasi: [
    { name: 'Opening', vals: [14, 16, 18, 20, 22, 24, 26] },
    { name: 'Dinamika gerakan', vals: [16, 18, 20, 22, 24, 26, 28] },
    { name: 'Ragam gerakan', vals: [16, 17, 18, 19, 20, 21, 22] },
    { name: 'Volume / eksplorasi lapangan', vals: [16, 17, 18, 19, 20, 21, 22] },
    { name: 'Unsur PBB', vals: [18, 20, 22, 24, 26, 28, 30] },
    { name: 'Kerapihan barisan', vals: [8, 9, 10, 11, 12, 13, 14] },
    { name: 'Kekompakan dan detail gerakan', vals: [8, 9, 10, 11, 12, 13, 14] },
    { name: 'Estetika dan kesesuaian gerakan', vals: [10, 11, 12, 13, 14, 15, 16] },
    { name: 'Kreativitas (tema, konsep gerakan, dan alur cerita)', vals: [12, 13, 14, 15, 16, 17, 18] },
    { name: 'Ekspresi (pembawaan dan penjiwaan)', vals: [4, 5, 6, 7, 8, 9, 10] }
  ],
  formasi: [
    { name: 'Dinamika struktur (buka formasi)', vals: [14, 16, 18, 20, 22, 24, 26] },
    { name: 'Ragam gerakan (buka formasi)', vals: [14, 15, 16, 17, 18, 19, 20] },
    { name: 'Bentuk akhir formasi', vals: [12, 14, 16, 18, 20, 22, 24] },
    { name: 'Pesan yang disampaikan', vals: [4, 5, 6, 7, 8, 9, 10] },
    { name: 'Dinamika struktur (tutup formasi)', vals: [14, 16, 18, 20, 22, 24, 26] },
    { name: 'Ragam gerakan (tutup formasi)', vals: [14, 15, 16, 17, 18, 19, 20] },
    { name: 'Unsur PBB', vals: [16, 18, 20, 22, 24, 26, 28] },
    { name: 'Kerapihan barisan', vals: [8, 9, 10, 11, 12, 13, 14] },
    { name: 'Kekompakan & detail gerakan', vals: [8, 9, 10, 11, 12, 13, 14] },
    { name: 'Estetika dan kesesuaian gerakan', vals: [10, 11, 12, 13, 14, 15, 16] },
    { name: 'Kreativitas (tema, konsep gerakan, dan alur cerita)', vals: [12, 13, 14, 15, 16, 17, 18] },
    { name: 'Ekspresi (pembawaan dan penjiwaan)', vals: [4, 5, 6, 7, 8, 9, 10] },
    { name: 'Ending celebration', vals: [12, 14, 16, 18, 20, 22, 24] }
  ],
  danpasVafor: [
    { name: 'Kesesuaian Aba-Aba Variasi', vals: [2, 3, 4, 5, 6, 7, 8] },
    { name: 'Kesesuaian Aba-Aba Formasi (Buka Formasi)', vals: [2, 3, 4, 5, 6, 7, 8] },
    { name: 'Kesesuaian Aba-Aba Formasi (Tutup Formasi)', vals: [2, 3, 4, 5, 6, 7, 8] },
    { name: 'Intonasi dan Artikulasi', vals: [7, 8, 9, 10, 11, 12, 13] },
    { name: 'Pembawaan dan Penjiwaan', vals: [7, 8, 9, 10, 11, 12, 13] }
  ],
  kostum: [
    { name: 'Desain dan Keserasian Warna Kostum', vals: [6, 7, 8, 9, 10] },
    { name: 'Body Fitting', vals: [6, 7, 8, 9, 10] },
    { name: 'Kerapian Kostum', vals: [6, 7, 8, 9, 10] },
    { name: 'Keselarasan Penutup Kepala', vals: [6, 7, 8, 9, 10] },
    { name: 'Kesopanan Kostum', vals: [6, 7, 8, 9, 10] }
  ],
  makeup: [
    { name: 'Kesesuaian Make Up Dengan Gender', vals: [6, 7, 8, 9, 10] },
    { name: 'Kerapihan Make Up', vals: [6, 7, 8, 9, 10] },
    { name: 'Keselarasan Make Up Dengan Kostum', vals: [6, 7, 8, 9, 10] },
    { name: 'Ketahanan Make Up', vals: [6, 7, 8, 9, 10] },
    { name: 'Total Look Keseluruhan', vals: [6, 7, 8, 9, 10] }
  ],
  minPeringkat: [
    { name: 'Pasukan tidak lengkap', rule: '-100 /org' },
    { name: 'Terlambat masuk DP setelah dipanggil 3 kali', rule: '-15 /mnt' },
    { name: 'Melebihi batas waktu tampil (Otomatis Timer)', rule: '-10 /dtk', readonly: true },
    { name: 'Pingsan saat penampilan', rule: '-100 /org' },
    { name: 'Menginjak garis saat penampilan', rule: '-10 /org' },
    { name: 'Menyalakan flare dan properti berbau mistis', rule: '-150 /item' },
    { name: 'Mengotori lapangan', rule: '-5 /item' }
  ],
  minUmum: [
    { name: 'Terlambat registrasi', rule: '-30 /mnt' },
    { name: 'Berkas administrasi tidak lengkap', rule: '-50' },
    { name: 'Tidak membawa trashbag', rule: '-10 /item' },
    { name: 'Tidak mengikuti apel', rule: '-50' },
    { name: 'Merusak fasilitas sekolah', rule: '-500' },
    { name: 'Tidak menjaga kebersihan basecamp', rule: '-500' },
    { name: 'Telat / tidak mengumpulkan foto pleton', rule: '-100' },
    { name: 'Tidak melaksanakan varfor', rule: '-100' }
  ]
};

/* ==================== STATE APLIKASI ==================== */
const state = {
  user: null, // { role, username, parity }
  participants: { smp: [], sma: [] },
  rekapLevel: 'SMP',
  scores: {
    pbb: Array.from({ length: 21 }, () => ['', '']),
    danpasPbb: Array.from({ length: 6 }, () => ['', '']),
    variasi: Array.from({ length: 10 }, () => ['', '']),
    formasi: Array.from({ length: 13 }, () => ['', '']),
    danpasVafor: Array.from({ length: 5 }, () => ['', '']),
    kostum: Array(5).fill(''),
    makeup: Array(5).fill(''),
    penguranganPeringkat: Array(7).fill(''),
    penguranganUmum: Array(8).fill('')
  },
  timer: {
    level: 'SMP',
    type: 'PBB', // 'PBB' atau 'VAFOR'
    selected: null,
    running: false,
    elapsedMs: 0,
    lastTick: 0,
    rafId: null
  },
  checker: {
    level: 'SMP',
    checked: Array(21).fill(false),
    garisCount: 0
  }
};

/* ==================== API HELPER ==================== */
async function callGas(payload) {
  if (!GAS_WEB_APP_URL || GAS_WEB_APP_URL.startsWith('ISI_URL')) {
    throw new Error('URL Google Apps Script belum dipasang di app.js.');
  }
  const res = await fetch(GAS_WEB_APP_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
  return await res.json();
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add('hidden'), 3400);
}

/* ==================== 1. LOGIN & ROUTING ROLE ==================== */
document.getElementById('togglePasswordBtn').addEventListener('click', () => {
  const pwd = document.getElementById('passwordInput');
  pwd.type = pwd.type === 'password' ? 'text' : 'password';
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('usernameInput').value.trim();
  const password = document.getElementById('passwordInput').value.trim();
  const errBox = document.getElementById('loginError');
  const submitBtn = document.getElementById('loginSubmitBtn');

  errBox.classList.add('hidden');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Memverifikasi...';

  try {
    const res = await callGas({ action: 'login', username, password });
    if (!res.success) {
      throw new Error(res.message || 'Login gagal.');
    }

    state.user = res.user;
    sessionStorage.setItem('sandhyakala_user', JSON.stringify(res.user));
    await enterWorkspace();
  } catch (err) {
    errBox.textContent = err.message;
    errBox.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Log in';
  }
});

document.getElementById('logoutBtn').addEventListener('click', () => {
  sessionStorage.removeItem('sandhyakala_user');
  location.reload();
});

async function enterWorkspace() {
  document.getElementById('loginView').classList.add('hidden');
  document.getElementById('appShell').classList.remove('hidden');
  document.getElementById('activeRoleBadge').textContent = state.user.role;

  // Muat daftar peserta sesuai parity role (GANJIL / GENAP / ALL)
  const pRes = await callGas({ action: 'getParticipants', parity: state.user.parity });
  if (pRes.success) {
    state.participants.smp = pRes.smp;
    state.participants.sma = pRes.sma;
  }

  const roleLower = state.user.role.toLowerCase();
  document.getElementById('rekapModule').classList.add('hidden');
  document.getElementById('timerModule').classList.add('hidden');
  document.getElementById('checkerModule').classList.add('hidden');

  if (roleLower.includes('timer')) {
    state.timer.type = roleLower.includes('vafor') ? 'VAFOR' : 'PBB';
    document.getElementById('timerModeTitle').textContent = 'TIMER ' + state.timer.type;
    document.getElementById('timerLimitMinutes').value = state.timer.type === 'VAFOR' ? 5 : 9;
    document.getElementById('timerModule').classList.remove('hidden');
    renderTimerParticipantList();
  } else if (roleLower.includes('checker')) {
    document.getElementById('checkerModule').classList.remove('hidden');
    initCheckerModule();
  } else {
    // Rekap Ganjil atau Rekap Genap
    document.getElementById('parityLabelText').textContent = state.user.parity;
    document.getElementById('rekapModule').classList.remove('hidden');
    initRekapModule();
  }
}

/* ==================== 2. MODUL REKAP GANJIL / GENAP ==================== */
function initRekapModule() {
  buildDualJudgeList('pbbRubricList', RUBRIC.pbb, 'pbb', 'Juri 1', 'Juri 2');
  buildDualJudgeList('danpasPbbRubricList', RUBRIC.danpasPbb, 'danpasPbb', 'Juri 1', 'Juri 2');
  buildDualJudgeList('variasiRubricList', RUBRIC.variasi, 'variasi', 'Juri 3', 'Juri 4');
  buildDualJudgeList('formasiRubricList', RUBRIC.formasi, 'formasi', 'Juri 3', 'Juri 4');
  buildDualJudgeList('danpasVaforRubricList', RUBRIC.danpasVafor, 'danpasVafor', 'Juri 3', 'Juri 4');
  buildSingleJudgeList('kostumRubricList', RUBRIC.kostum, 'kostum', 'Juri Kostum');
  buildSingleJudgeList('makeupRubricList', RUBRIC.makeup, 'makeup', 'Juri Make Up');
  buildPenaltyLists();
  populateRekapParticipants();
}

document.querySelectorAll('#rekapLevelSwitcher .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#rekapLevelSwitcher .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.rekapLevel = btn.dataset.level;
    populateRekapParticipants();
  });
});

document.querySelectorAll('.cat-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

function populateRekapParticipants() {
  const list = state.rekapLevel === 'SMA' ? state.participants.sma : state.participants.smp;
  const select = document.getElementById('rekapParticipantSelect');
  select.innerHTML = list.map(p =>
    `<option value="${p.noUrut}">No. ${p.noUrut} — ${p.namaSekolah}</option>`
  ).join('');

  if (list.length > 0) {
    loadSelectedParticipantScores();
  }
}

document.getElementById('rekapParticipantSelect').addEventListener('change', loadSelectedParticipantScores);
document.getElementById('reloadParticipantBtn').addEventListener('click', loadSelectedParticipantScores);

async function loadSelectedParticipantScores() {
  const select = document.getElementById('rekapParticipantSelect');
  const noUrut = Number(select.value);
  if (!noUrut) return;

  const selectedText = select.options[select.selectedIndex]?.text || '-';
  document.getElementById('stickyParticipantName').textContent = `${state.rekapLevel} | ${selectedText}`;
  document.getElementById('syncStatusText').textContent = 'Memuat data...';

  try {
    const res = await callGas({ action: 'getParticipantData', tingkat: state.rekapLevel, noUrut });
    if (res.success && res.data) {
      const d = res.data;
      state.scores.pbb = d.pbb;
      state.scores.danpasPbb = d.danpasPbb;
      state.scores.variasi = d.variasi;
      state.scores.formasi = d.formasi;
      state.scores.danpasVafor = d.danpasVafor;
      state.scores.kostum = d.kostum;
      state.scores.makeup = d.makeup;
      state.scores.penguranganPeringkat = d.penguranganPeringkat;
      state.scores.penguranganUmum = d.penguranganUmum;

      document.getElementById('displayWaktuTotal').textContent = `${d.totalWaktu} (${d.waktu1} + ${d.waktu2})`;
      syncRubricSelectionUI();
      recalculateTotals();
      document.getElementById('syncStatusText').textContent = 'Tersinkron';
    }
  } catch (err) {
    showToast(err.message);
    document.getElementById('syncStatusText').textContent = 'Gagal memuat';
  }
}

function buildDualJudgeList(containerId, items, key, j1Label, j2Label) {
  const container = document.getElementById(containerId);
  container.innerHTML = items.map((item, idx) => {
    const maxVal = item.vals[item.vals.length - 1];
    const pills1 = item.vals.map(v =>
      `<button type="button" class="score-pill" data-key="${key}" data-row="${idx}" data-col="0" data-val="${v}">${v}</button>`
    ).join('');
    const pills2 = item.vals.map(v =>
      `<button type="button" class="score-pill" data-key="${key}" data-row="${idx}" data-col="1" data-val="${v}">${v}</button>`
    ).join('');

    return `
      <div class="rubric-item">
        <div>
          <div class="rubric-title">${idx + 1}. ${item.name}</div>
          <div class="rubric-max">Max: ${maxVal} / juri</div>
        </div>
        <div class="judge-rows">
          <div class="judge-row"><span class="judge-label">${j1Label}</span><div class="score-pills-wrap">${pills1}</div></div>
          <div class="judge-row"><span class="judge-label">${j2Label}</span><div class="score-pills-wrap">${pills2}</div></div>
        </div>
      </div>
    `;
  }).join('');

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.score-pill');
    if (!btn) return;
    const { key: k, row, col, val } = btn.dataset;
    const r = Number(row);
    const c = Number(col);
    const numVal = Number(val);

    state.scores[k][r][c] = state.scores[k][r][c] === numVal ? '' : numVal;
    syncRubricSelectionUI();
    recalculateTotals();
  });
}

function buildSingleJudgeList(containerId, items, key, judgeLabel) {
  const container = document.getElementById(containerId);
  container.innerHTML = items.map((item, idx) => {
    const maxVal = item.vals[item.vals.length - 1];
    const pills = item.vals.map(v =>
      `<button type="button" class="score-pill" data-key="${key}" data-row="${idx}" data-val="${v}">${v}</button>`
    ).join('');

    return `
      <div class="rubric-item">
        <div>
          <div class="rubric-title">${idx + 1}. ${item.name}</div>
          <div class="rubric-max">Max: ${maxVal}</div>
        </div>
        <div class="judge-rows">
          <div class="judge-row"><span class="judge-label">${judgeLabel}</span><div class="score-pills-wrap">${pills}</div></div>
        </div>
      </div>
    `;
  }).join('');

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.score-pill');
    if (!btn) return;
    const { key: k, row, val } = btn.dataset;
    const r = Number(row);
    const numVal = Number(val);

    state.scores[k][r] = state.scores[k][r] === numVal ? '' : numVal;
    syncRubricSelectionUI();
    recalculateTotals();
  });
}

function buildPenaltyLists() {
  const pContainer = document.getElementById('minPeringkatList');
  pContainer.innerHTML = RUBRIC.minPeringkat.map((item, idx) => `
    <div class="penalty-row">
      <div>${idx + 1}. ${item.name}<small>${item.rule}</small></div>
      <input type="number" class="num-input penalty-input" data-ptype="peringkat" data-idx="${idx}" ${item.readonly ? 'readonly' : ''} placeholder="0" />
    </div>
  `).join('');

  const uContainer = document.getElementById('minUmumList');
  uContainer.innerHTML = RUBRIC.minUmum.map((item, idx) => `
    <div class="penalty-row">
      <div>${idx + 1}. ${item.name}<small>${item.rule}</small></div>
      <input type="number" class="num-input penalty-input" data-ptype="umum" data-idx="${idx}" placeholder="0" />
    </div>
  `).join('');

  document.querySelectorAll('.penalty-input').forEach(inp => {
    inp.addEventListener('input', () => {
      const idx = Number(inp.dataset.idx);
      const val = inp.value === '' ? '' : -Math.abs(Number(inp.value));
      if (inp.dataset.ptype === 'peringkat') {
        state.scores.penguranganPeringkat[idx] = val;
      } else {
        state.scores.penguranganUmum[idx] = val;
      }
      recalculateTotals();
    });
  });
}

function syncRubricSelectionUI() {
  document.querySelectorAll('.score-pill').forEach(btn => {
    const { key, row, col, val } = btn.dataset;
    const r = Number(row);
    const numVal = Number(val);
    const currentVal = col !== undefined ? state.scores[key][r][Number(col)] : state.scores[key][r];
    btn.classList.toggle('selected', Number(currentVal) === numVal && currentVal !== '');
  });

  document.querySelectorAll('.penalty-input').forEach(inp => {
    const idx = Number(inp.dataset.idx);
    const raw = inp.dataset.ptype === 'peringkat'
      ? state.scores.penguranganPeringkat[idx]
      : state.scores.penguranganUmum[idx];
    inp.value = raw === '' || raw === 0 ? '' : raw;
  });
}

function sum2D(arr) {
  return arr.reduce((acc, row) => acc + (Number(row[0]) || 0) + (Number(row[1]) || 0), 0);
}

function sum1D(arr) {
  return arr.reduce((acc, v) => acc + (Number(v) || 0), 0);
}

function recalculateTotals() {
  const tPbb = sum2D(state.scores.pbb);
  const tDanpasPbb = sum2D(state.scores.danpasPbb);
  const tVariasi = sum2D(state.scores.variasi);
  const tFormasi = sum2D(state.scores.formasi);
  const tDanpasVafor = sum2D(state.scores.danpasVafor);
  const tKostum = sum1D(state.scores.kostum);
  const tMakeup = sum1D(state.scores.makeup);
  const tMinPeringkat = sum1D(state.scores.penguranganPeringkat);
  const tMinUmum = sum1D(state.scores.penguranganUmum);

  document.getElementById('subPbb').textContent = tPbb;
  document.getElementById('subDanpasPbb').textContent = tDanpasPbb;
  document.getElementById('subVariasi').textContent = tVariasi;
  document.getElementById('subFormasi').textContent = tFormasi;
  document.getElementById('subDanpasVafor').textContent = tDanpasVafor;
  document.getElementById('subKostum').textContent = tKostum;
  document.getElementById('subMakeup').textContent = tMakeup;
  document.getElementById('subMinPeringkat').textContent = tMinPeringkat;
  document.getElementById('subMinUmum').textContent = tMinUmum;

  const totalKejuaraan = tPbb + tDanpasPbb + tMinPeringkat;
  const totalUmum = totalKejuaraan + tVariasi + tFormasi + tDanpasVafor + tKostum + tMakeup + tMinUmum;

  document.getElementById('displayTotalKejuaraan').textContent = totalKejuaraan;
  document.getElementById('displayTotalUmum').textContent = totalUmum;
}

document.getElementById('saveScoresBtn').addEventListener('click', async () => {
  const noUrut = Number(document.getElementById('rekapParticipantSelect').value);
  const btn = document.getElementById('saveScoresBtn');
  btn.disabled = true;
  btn.textContent = 'Menyimpan...';

  try {
    const res = await callGas({
      action: 'saveScores',
      tingkat: state.rekapLevel,
      noUrut,
      scores: state.scores
    });
    if (!res.success) throw new Error(res.message);
    showToast(res.message);
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Simpan Nilai ke Spreadsheet';
  }
});

/* ==================== 3. MODUL TIMER PBB & TIMER VAFOR ==================== */
document.querySelectorAll('#timerLevelSwitcher .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#timerLevelSwitcher .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.timer.level = btn.dataset.level;
    renderTimerParticipantList();
  });
});

document.getElementById('timerSearchInput').addEventListener('input', renderTimerParticipantList);

function renderTimerParticipantList() {
  const keyword = document.getElementById('timerSearchInput').value.trim().toLowerCase();
  const list = state.timer.level === 'SMA' ? state.participants.sma : state.participants.smp;
  const filtered = list.filter(p =>
    String(p.noUrut).includes(keyword) || p.namaSekolah.toLowerCase().includes(keyword)
  );

  const grid = document.getElementById('timerParticipantGrid');
  grid.innerHTML = filtered.map(p => `
    <button type="button" class="participant-card" data-no="${p.noUrut}">
      <div class="p-number-badge">${p.noUrut}</div>
      <div class="p-card-info">
        <h4>${p.namaSekolah}</h4>
        <span>${p.tingkat === 'SMA' ? 'SMA/SMK/MA' : 'SMP/MTs'} • Klik untuk buka timer</span>
      </div>
    </button>
  `).join('');

  grid.querySelectorAll('.participant-card').forEach(card => {
    card.addEventListener('click', () => {
      const no = Number(card.dataset.no);
      const participant = list.find(item => item.noUrut === no);
      openActiveTimer(participant);
    });
  });
}

function openActiveTimer(participant) {
  stopTimerLoop();
  state.timer.selected = participant;
  state.timer.elapsedMs = 0;
  state.timer.running = false;

  document.getElementById('timerLevelPill').textContent = participant.tingkat === 'SMA' ? 'SMA / SMK / MA' : 'SMP / MTs';
  document.getElementById('timerParticipantName').textContent = `${participant.noUrut}. ${participant.namaSekolah}`;
  document.getElementById('timerListScreen').classList.add('hidden');
  document.getElementById('timerActiveScreen').classList.remove('hidden');
  updateTimerVisuals();
}

document.getElementById('backToTimerListBtn').addEventListener('click', () => {
  stopTimerLoop();
  document.getElementById('timerActiveScreen').classList.add('hidden');
  document.getElementById('timerListScreen').classList.remove('hidden');
});

document.getElementById('timerToggleBtn').addEventListener('click', () => {
  if (state.timer.running) {
    stopTimerLoop();
  } else {
    state.timer.running = true;
    state.timer.lastTick = performance.now();
    document.getElementById('timerPlayIcon').classList.add('hidden');
    document.getElementById('timerPauseIcon').classList.remove('hidden');
    document.getElementById('timerToggleLabel').textContent = 'Jeda';
    timerLoop();
  }
});

document.getElementById('timerResetBtn').addEventListener('click', () => {
  stopTimerLoop();
  state.timer.elapsedMs = 0;
  updateTimerVisuals();
});

function stopTimerLoop() {
  state.timer.running = false;
  if (state.timer.rafId) cancelAnimationFrame(state.timer.rafId);
  document.getElementById('timerPlayIcon').classList.remove('hidden');
  document.getElementById('timerPauseIcon').classList.add('hidden');
  document.getElementById('timerToggleLabel').textContent = 'Mulai';
}

function timerLoop() {
  if (!state.timer.running) return;
  const now = performance.now();
  state.timer.elapsedMs += now - state.timer.lastTick;
  state.timer.lastTick = now;
  updateTimerVisuals();
  state.timer.rafId = requestAnimationFrame(timerLoop);
}

function formatMmSs(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function updateTimerVisuals() {
  const totalSec = Math.floor(state.timer.elapsedMs / 1000);
  const limitMin = Math.max(1, Number(document.getElementById('timerLimitMinutes').value) || 9);
  const limitSec = limitMin * 60;
  const isOvertime = totalSec > limitSec;

  document.getElementById('timerDigitalDisplay').textContent = formatMmSs(totalSec);

  const stageCard = document.getElementById('timerStageCard');
  const callout = document.getElementById('timerStatusCallout');
  const overtimeBadge = document.getElementById('timerOvertimeBadge');

  if (isOvertime) {
    const overSec = totalSec - limitSec;
    stageCard.classList.add('overtime-mode');
    overtimeBadge.classList.remove('hidden');
    overtimeBadge.textContent = `OVERTIME +${formatMmSs(overSec)} (-${overSec * 10} poin)`;
    callout.textContent = `Melewati batas ${limitMin}:00! Waktu terus berjalan.`;
  } else {
    stageCard.classList.remove('overtime-mode');
    overtimeBadge.classList.add('hidden');
    if (totalSec === 0 && !state.timer.running) {
      callout.textContent = `Batas waktu maksimal ${limitMin}:00`;
    } else if (limitSec - totalSec <= 60) {
      callout.textContent = `Perhatian: Sisa waktu kurang dari 1 menit!`;
    } else {
      callout.textContent = state.timer.running ? 'Timer aktif sedang berjalan...' : 'Timer dijeda';
    }
  }

  // Update Cincin Progres & Thumb Indicator (Keliling r=108 -> 678.58)
  const circumference = 2 * Math.PI * 108;
  const ratio = Math.min(1, (state.timer.elapsedMs / 1000) / limitSec);
  const offset = circumference * (1 - ratio);
  const arc = document.getElementById('timerProgressArc');
  arc.style.strokeDasharray = circumference;
  arc.style.strokeDashoffset = offset;

  const angleRad = (ratio * 360 - 90) * (Math.PI / 180);
  const tx = 130 + 108 * Math.cos(angleRad);
  const ty = 130 + 108 * Math.sin(angleRad);
  document.getElementById('timerThumbGroup').setAttribute('transform', `translate(${tx.toFixed(1)}, ${ty.toFixed(1)})`);
}

document.getElementById('saveTimerBtn').addEventListener('click', async () => {
  if (!state.timer.selected) return;
  stopTimerLoop();

  const totalSec = Math.floor(state.timer.elapsedMs / 1000);
  const btn = document.getElementById('saveTimerBtn');
  btn.disabled = true;
  btn.textContent = 'Menyimpan ke Spreadsheet...';

  try {
    const res = await callGas({
      action: 'saveTimer',
      tingkat: state.timer.selected.tingkat,
      noUrut: state.timer.selected.noUrut,
      namaSekolah: state.timer.selected.namaSekolah,
      timerType: state.timer.type,
      seconds: totalSec
    });
    if (!res.success) throw new Error(res.message);
    showToast(res.message);
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Simpan Waktu ke Input Nilai';
  }
});

/* ==================== 4. MODUL CHECKER PBB & PELANGGARAN ==================== */
function initCheckerModule() {
  const container = document.getElementById('checkerAbaList');
  container.innerHTML = RUBRIC.pbb.map((item, idx) => `
    <label class="checker-item" id="checkerLabel_${idx}">
      <input type="checkbox" data-idx="${idx}" />
      <span>${idx + 1}. ${item.name}</span>
    </label>
  `).join('');

  container.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      const idx = Number(cb.dataset.idx);
      state.checker.checked[idx] = cb.checked;
      document.getElementById(`checkerLabel_${idx}`).classList.toggle('checked', cb.checked);
      updateCheckerSummary();
    });
  });

  populateCheckerParticipants();
}

document.querySelectorAll('#checkerLevelSwitcher .seg-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#checkerLevelSwitcher .seg-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.checker.level = btn.dataset.level;
    populateCheckerParticipants();
  });
});

function populateCheckerParticipants() {
  const list = state.checker.level === 'SMA' ? state.participants.sma : state.participants.smp;
  const select = document.getElementById('checkerParticipantSelect');
  select.innerHTML = list.map(p =>
    `<option value="${p.noUrut}">No. ${p.noUrut} — ${p.namaSekolah}</option>`
  ).join('');
  resetCheckerForm();
}

document.getElementById('checkerParticipantSelect').addEventListener('change', resetCheckerForm);

function resetCheckerForm() {
  state.checker.checked = Array(21).fill(false);
  state.checker.garisCount = 0;
  document.querySelectorAll('#checkerAbaList input[type="checkbox"]').forEach((cb, idx) => {
    cb.checked = false;
    document.getElementById(`checkerLabel_${idx}`).classList.remove('checked');
  });
  document.getElementById('vTidakLengkap').value = '';
  document.getElementById('vTerlambatDp').value = '';
  document.getElementById('vPingsan').value = '';
  document.getElementById('vFlare').value = '';
  document.getElementById('vKotor').value = '';
  document.getElementById('catatanPelanggaranText').value = '';
  updateCheckerSummary();
  updateGarisUI();
}

document.getElementById('checkAllAbaBtn').addEventListener('click', () => {
  document.querySelectorAll('#checkerAbaList input[type="checkbox"]').forEach((cb, idx) => {
    cb.checked = true;
    state.checker.checked[idx] = true;
    document.getElementById(`checkerLabel_${idx}`).classList.add('checked');
  });
  updateCheckerSummary();
});

document.getElementById('uncheckAllAbaBtn').addEventListener('click', () => {
  document.querySelectorAll('#checkerAbaList input[type="checkbox"]').forEach((cb, idx) => {
    cb.checked = false;
    state.checker.checked[idx] = false;
    document.getElementById(`checkerLabel_${idx}`).classList.remove('checked');
  });
  updateCheckerSummary();
});

function updateCheckerSummary() {
  const count = state.checker.checked.filter(Boolean).length;
  document.getElementById('checkerProgressCount').textContent = `${count} / 21`;
}

document.getElementById('garisPlusBtn').addEventListener('click', () => {
  state.checker.garisCount += 1;
  updateGarisUI();
});

document.getElementById('garisMinusBtn').addEventListener('click', () => {
  state.checker.garisCount = Math.max(0, state.checker.garisCount - 1);
  updateGarisUI();
});

function updateGarisUI() {
  const c = state.checker.garisCount;
  document.getElementById('garisCountVal').textContent = c;
  document.getElementById('garisPenaltyVal').textContent = `${c * -10} poin`;
}

document.getElementById('saveCheckerBtn').addEventListener('click', async () => {
  const select = document.getElementById('checkerParticipantSelect');
  const noUrut = Number(select.value);
  const list = state.checker.level === 'SMA' ? state.participants.sma : state.participants.smp;
  const participant = list.find(p => p.noUrut === noUrut);
  if (!participant) return;

  const missingCommands = RUBRIC.pbb
    .filter((_, idx) => !state.checker.checked[idx])
    .map((item, idx) => item.name);

  const btn = document.getElementById('saveCheckerBtn');
  btn.disabled = true;
  btn.textContent = 'Menyimpan Laporan...';

  try {
    const res = await callGas({
      action: 'saveChecker',
      tingkat: state.checker.level,
      noUrut: participant.noUrut,
      namaSekolah: participant.namaSekolah,
      checkedCount: state.checker.checked.filter(Boolean).length,
      missingCommands,
      keluarGarisCount: state.checker.garisCount,
      keluarGarisPoin: state.checker.garisCount * -10,
      pelanggaranLain: {
        tidakLengkap: document.getElementById('vTidakLengkap').value,
        terlambatDp: document.getElementById('vTerlambatDp').value,
        pingsan: document.getElementById('vPingsan').value,
        flareMistis: document.getElementById('vFlare').value,
        mengotoriLapangan: document.getElementById('vKotor').value
      },
      catatanPelanggaran: document.getElementById('catatanPelanggaranText').value.trim()
    });
    if (!res.success) throw new Error(res.message);
    showToast(res.message);
  } catch (err) {
    showToast(err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Simpan Laporan Checker PBB';
  }
});

/* ==================== AUTO-RESTORE SESSION ==================== */
window.addEventListener('DOMContentLoaded', () => {
  const saved = sessionStorage.getItem('sandhyakala_user');
  if (saved) {
    try {
      state.user = JSON.parse(saved);
      enterWorkspace();
    } catch (_) {
      sessionStorage.removeItem('sandhyakala_user');
    }
  }
});
