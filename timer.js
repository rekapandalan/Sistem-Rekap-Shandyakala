(function () {
  const C = window.APP_CONFIG;
  const session = C.requireSession(['timer.html']);
  if (!session) return;

  function detectSlotFromSession(s) {
    if (s.timerSlot === 'both') return { slot: 1, canSwitch: true };
    if (s.timerSlot === 2) return { slot: 2, canSwitch: false };
    if (s.timerSlot === 1) return { slot: 1, canSwitch: false };
    const text = `${s.user || ''} ${s.role || ''}`.toLowerCase();
    if (text.includes('vafor')) return { slot: 2, canSwitch: false };
    if (text.includes('pbb')) return { slot: 1, canSwitch: false };
    return { slot: 1, canSwitch: true };
  }

  const slotInfo = detectSlotFromSession(session);
  const SW_STORE_KEY = 'sandhyakala_sw_state_v2_' + (session.user || 'timer');

  const state = {
    view: 'list', // 'list' | 'stopwatch'
    tingkat: 'SMP/MTs',
    parityFilter: 'all',
    allParticipants: [],
    filteredParticipants: [],
    savedMap: {}, // key: `${tingkat}_${no}_${slot}` -> waktu string
    currentNo: null,
    activeSlot: slotInfo.slot, // 1 = G6 (PBB), 2 = G7 (Vafor)
    canSwitchSlot: slotInfo.canSwitch,
    sheetData: {
      waktu1: '0:00',
      waktu1Filled: false,
      waktu2: '0:00',
      waktu2Filled: false,
      waktuTotal: '0:00',
      waktuStatus: '',
      autoTimePenalty: 0
    },
    sw: {
      running: false,
      startedAt: 0,
      elapsedMs: 0
    },
    rafId: null,
    wakeLock: null
  };

  /* ==================== HELPERS ==================== */
  function getSlotMeta(slot) {
    return slot === 2
      ? { badge: 'VAFOR', title: 'TIMER VAFOR • SANDHYAKALA', sub: 'Target Sel G7', cell: 'G7', short: 'Timer Vafor' }
      : { badge: 'PBB', title: 'TIMER PBB • SANDHYAKALA', sub: 'Target Sel G6', cell: 'G6', short: 'Timer PBB' };
  }

  function getElapsedMs() {
    if (!state.sw.running) return state.sw.elapsedMs;
    return state.sw.elapsedMs + (Date.now() - state.sw.startedAt);
  }

  function getSwTimeStr() {
    return C.formatSeconds(Math.floor(getElapsedMs() / 1000));
  }

  function getCurrentSchoolName() {
    const p = state.allParticipants.find(x => x.no === state.currentNo);
    return p ? p.nama : (state.sheetData.sekolah || '-');
  }

  function persistSw() {
    localStorage.setItem(SW_STORE_KEY, JSON.stringify({
      running: state.sw.running,
      startedAt: state.sw.startedAt,
      elapsedMs: state.sw.elapsedMs,
      tingkat: state.tingkat,
      noUrut: state.currentNo,
      activeSlot: state.activeSlot
    }));
  }

  function clearPersistedSw() {
    localStorage.removeItem(SW_STORE_KEY);
  }

  function hasUnsavedSw() {
    return state.sw.running || state.sw.elapsedMs >= 1000;
  }

  /* ==================== WAKE LOCK ==================== */
  async function requestWakeLock() {
    const info = document.getElementById('wakeLockStatus');
    if (!('wakeLock' in navigator)) return;
    try {
      state.wakeLock = await navigator.wakeLock.request('screen');
      if (info) info.textContent = 'Layar dijaga tetap menyala selama stopwatch berjalan.';
      state.wakeLock.addEventListener('release', () => { state.wakeLock = null; });
    } catch (_) {}
  }

  async function releaseWakeLock() {
    if (state.wakeLock) {
      try { await state.wakeLock.release(); } catch (_) {}
      state.wakeLock = null;
    }
    const info = document.getElementById('wakeLockStatus');
    if (info) info.textContent = 'Spasi di laptop: Mulai / Jeda';
  }

  /* ==================== VIEW SWITCHING ==================== */
  function showView(viewName) {
    state.view = viewName;
    document.getElementById('listView').classList.toggle('hidden', viewName !== 'list');
    document.getElementById('stopwatchView').classList.toggle('hidden', viewName !== 'stopwatch');
  }

  function renderHeaderSlot() {
    const meta = getSlotMeta(state.activeSlot);
    const badge = document.getElementById('slotBadge');
    badge.textContent = meta.badge;
    badge.classList.toggle('vafor', state.activeSlot === 2);

    document.getElementById('topbarTitle').textContent = meta.title;
    document.getElementById('topbarSub').textContent = `${meta.sub} • ${session.user || session.role}`;

    const switcher = document.getElementById('slotSwitcher');
    if (state.canSwitchSlot) {
      switcher.classList.remove('hidden');
      document.getElementById('btnSlot1').classList.toggle('active', state.activeSlot === 1);
      document.getElementById('btnSlot2').classList.toggle('active', state.activeSlot === 2);
    } else {
      switcher.classList.add('hidden');
    }

    document.getElementById('swMetaLine').textContent = `${state.tingkat} • ${meta.short} (${meta.cell})`;
  }

  /* ==================== RENDER LIST NOMOR URUT ==================== */
  function applyParityAndRenderGrid() {
    if (state.parityFilter === 'odd') {
      state.filteredParticipants = state.allParticipants.filter(p => p.no % 2 !== 0);
    } else if (state.parityFilter === 'even') {
      state.filteredParticipants = state.allParticipants.filter(p => p.no % 2 === 0);
    } else {
      state.filteredParticipants = state.allParticipants.slice();
    }

    document.getElementById('countInfo').textContent = `${state.filteredParticipants.length} peserta`;
    const grid = document.getElementById('nomorGrid');

    if (state.filteredParticipants.length === 0) {
      grid.innerHTML = '<div class="nomor-empty">Tidak ada peserta pada filter ini.</div>';
      return;
    }

    grid.innerHTML = state.filteredParticipants.map(p => {
      const key = `${state.tingkat}_${p.no}_${state.activeSlot}`;
      const savedVal = state.savedMap[key];
      const cls = savedVal ? 'nomor-card saved' : 'nomor-card';
      return `
        <button type="button" class="${cls}" data-no="${p.no}">
          <span class="nomor-num">${String(p.no).padStart(2, '0')}</span>
          <span class="nomor-name">${C.esc(p.nama)}</span>
          ${savedVal ? `<span style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#34d399;font-weight:700;">${C.esc(savedVal)}</span>` : ''}
        </button>
      `;
    }).join('');

    grid.querySelectorAll('.nomor-card').forEach(btn => {
      btn.addEventListener('click', () => {
        const no = parseInt(btn.dataset.no, 10);
        if (!no) return;
        openParticipantStopwatch(no);
      });
    });
  }

  /* ==================== RENDER STOPWATCH ==================== */
  function renderStopwatchFrame() {
    const ms = getElapsedMs();
    const totalSec = Math.floor(ms / 1000);
    const centi = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');

    document.getElementById('swMainTime').textContent = C.formatSeconds(totalSec);
    document.getElementById('swCenti').textContent = centi;

    const partnerStr = state.activeSlot === 1 ? state.sheetData.waktu2 : state.sheetData.waktu1;
    const partnerSec = C.parseSeconds(partnerStr);
    const currentDraftSec = ms > 0
      ? totalSec
      : C.parseSeconds(state.activeSlot === 1 ? state.sheetData.waktu1 : state.sheetData.waktu2);

    const estTotalSec = currentDraftSec + partnerSec;
    const overSec = Math.max(0, estTotalSec - C.MAX_TIME_SECONDS);

    const ring = document.getElementById('swRing');
    const digits = document.getElementById('swDigits');
    const limitInfo = document.getElementById('swLimitInfo');

    ring.classList.remove('running', 'warn', 'overtime');
    digits.classList.remove('warn', 'overtime');
    limitInfo.classList.remove('warn', 'overtime');

    if (overSec > 0) {
      ring.classList.add('overtime');
      digits.classList.add('overtime');
      limitInfo.classList.add('overtime');
      limitInfo.textContent = `Total: ${C.formatSeconds(estTotalSec)} (+${overSec} dtk → penalti ${overSec * C.OVERTIME_RATE})`;
    } else if (estTotalSec >= C.MAX_TIME_SECONDS - 60) {
      ring.classList.add('warn');
      digits.classList.add('warn');
      limitInfo.classList.add('warn');
      limitInfo.textContent = `Total: ${C.formatSeconds(estTotalSec)} / 9:00 (Mendekati batas)`;
    } else {
      if (state.sw.running) ring.classList.add('running');
      limitInfo.textContent = `Estimasi Total: ${C.formatSeconds(estTotalSec)} / Batas 9:00`;
    }

    const toggleBtn = document.getElementById('btnSwToggle');
    toggleBtn.classList.toggle('running', state.sw.running);
    document.getElementById('iconPlay').classList.toggle('hidden', state.sw.running);
    document.getElementById('iconPause').classList.toggle('hidden', !state.sw.running);

    document.getElementById('btnSaveStopwatch').disabled = ms < 1000 && !state.sw.running;
  }

  function startTickLoop() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    const tick = () => {
      renderStopwatchFrame();
      if (state.sw.running) state.rafId = requestAnimationFrame(tick);
    };
    state.rafId = requestAnimationFrame(tick);
  }

  function renderSheetStats() {
    const d = state.sheetData;
    document.getElementById('statT1Val').textContent = d.waktu1 || '0:00';
    document.getElementById('statT2Val').textContent = d.waktu2 || '0:00';
    document.getElementById('statTotalVal').textContent = d.waktuTotal || '0:00';

    if (d.waktu1Filled) state.savedMap[`${state.tingkat}_${state.currentNo}_1`] = d.waktu1;
    if (d.waktu2Filled) state.savedMap[`${state.tingkat}_${state.currentNo}_2`] = d.waktu2;

    const slotFilled = state.activeSlot === 1 ? d.waktu1Filled : d.waktu2Filled;
    const slotVal = state.activeSlot === 1 ? d.waktu1 : d.waktu2;
    const manualEl = document.getElementById('inputManualTime');
    if (document.activeElement !== manualEl) {
      manualEl.value = slotFilled ? slotVal : '';
    }
    renderStopwatchFrame();
  }

  /* ==================== STOPWATCH CONTROLS ==================== */
  function swStart() {
    if (state.sw.running) return;
    state.sw.running = true;
    state.sw.startedAt = Date.now();
    persistSw();
    requestWakeLock();
    startTickLoop();
  }

  function swPause() {
    if (!state.sw.running) return;
    state.sw.elapsedMs += Date.now() - state.sw.startedAt;
    state.sw.running = false;
    persistSw();
    releaseWakeLock();
    renderStopwatchFrame();
  }

  function swReset(skipConfirm = false) {
    if (!skipConfirm && getElapsedMs() > 0 && !confirm('Reset stopwatch ke 0:00?')) return;
    state.sw.running = false;
    state.sw.startedAt = 0;
    state.sw.elapsedMs = 0;
    clearPersistedSw();
    releaseWakeLock();
    if (state.rafId) cancelAnimationFrame(state.rafId);
    renderStopwatchFrame();
  }

  /* ==================== API CALLS ==================== */
  async function loadParticipants() {
    const grid = document.getElementById('nomorGrid');
    grid.innerHTML = '<div class="nomor-empty">Memuat daftar peserta...</div>';
    try {
      const res = await C.apiCall({
        action: 'getParticipants',
        tingkat: state.tingkat,
        parity: 'all'
      });
      state.allParticipants = res.participants || [];
      applyParityAndRenderGrid();
    } catch (e) {
      grid.innerHTML = `<div class="nomor-empty">${C.esc(e.message)}</div>`;
      C.showToast(e.message, true);
    }
  }

  async function openParticipantStopwatch(noUrut) {
    state.currentNo = noUrut;
    swReset(true);
    document.getElementById('swNoBadge').textContent = String(noUrut).padStart(2, '0');
    document.getElementById('swSchoolName').textContent = getCurrentSchoolName();
    renderHeaderSlot();
    showView('stopwatch');

    C.setLoading(true, `Membaca waktu No. ${noUrut}...`);
    try {
      const res = await C.apiCall({
        action: 'getTimerData',
        tingkat: state.tingkat,
        noUrut: noUrut
      });
      state.sheetData = res;
      renderSheetStats();
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function saveTimeValue(timeRaw, fromStopwatch = false) {
    if (!state.currentNo) return;
    const check = C.normalizeTime(timeRaw);
    if (!check.ok) {
      C.showToast(check.error, true);
      return;
    }

    const meta = getSlotMeta(state.activeSlot);
    const sekolah = getCurrentSchoolName();
    if (!confirm(`Simpan ${check.value} ke ${meta.cell} (${meta.short}) untuk No. ${state.currentNo} - ${sekolah}?`)) {
      return;
    }

    if (fromStopwatch && state.sw.running) swPause();

    C.setLoading(true, `Menyimpan ke ${meta.cell}...`);
    try {
      const payload = {
        action: 'saveTimer',
        tingkat: state.tingkat,
        noUrut: state.currentNo,
        slot: state.activeSlot,
        operator: session.user,
        sekolah: sekolah
      };
      if (state.activeSlot === 1) payload.waktu1 = check.value;
      else payload.waktu2 = check.value;

      const res = await C.apiCall(payload);
      state.sheetData = res;
      state.savedMap[`${state.tingkat}_${state.currentNo}_${state.activeSlot}`] = check.value;
      if (fromStopwatch) swReset(true);

      renderSheetStats();
      applyParityAndRenderGrid();
      C.showToast(res.message || `Waktu ${check.value} tersimpan ke ${meta.cell}.`);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  /* ==================== INIT & EVENTS ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    renderHeaderSlot();
    showView('list');
    loadParticipants();

    document.querySelectorAll('.tingkat-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tingkat-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.tingkat = btn.dataset.tingkat;
        loadParticipants();
      });
    });

    document.querySelectorAll('#parityGroup .dark-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#parityGroup .dark-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.parityFilter = btn.dataset.parity;
        applyParityAndRenderGrid();
      });
    });

    document.getElementById('btnReloadTop').addEventListener('click', () => {
      if (state.view === 'list') loadParticipants();
      else if (state.currentNo) openParticipantStopwatch(state.currentNo);
    });

    document.getElementById('btnLogout').addEventListener('click', () => {
      if (hasUnsavedSw() && !confirm('Stopwatch belum disimpan. Yakin keluar?')) return;
      clearPersistedSw();
      releaseWakeLock();
      C.logout();
    });

    document.getElementById('btnBackToList').addEventListener('click', () => {
      if (hasUnsavedSw() && !confirm('Stopwatch belum disimpan. Kembali ke daftar nomor urut?')) return;
      swReset(true);
      showView('list');
    });

    if (state.canSwitchSlot) {
      document.getElementById('btnSlot1').addEventListener('click', () => {
        state.activeSlot = 1;
        renderHeaderSlot();
        renderSheetStats();
      });
      document.getElementById('btnSlot2').addEventListener('click', () => {
        state.activeSlot = 2;
        renderHeaderSlot();
        renderSheetStats();
      });
    }

    document.getElementById('btnSwToggle').addEventListener('click', () => {
      if (state.sw.running) swPause();
      else swStart();
    });

    document.getElementById('btnSwReset').addEventListener('click', () => swReset(false));
    document.getElementById('btnSaveStopwatch').addEventListener('click', () => {
      saveTimeValue(getSwTimeStr(), true);
    });

    document.getElementById('btnSaveManual').addEventListener('click', () => {
      saveTimeValue(document.getElementById('inputManualTime').value, false);
    });

    document.addEventListener('keydown', (e) => {
      if (state.view !== 'stopwatch') return;
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.sw.running) swPause();
        else swStart();
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && state.sw.running) {
        requestWakeLock();
        renderStopwatchFrame();
      }
    });
  });
})();
