(function () {
  const C = window.APP_CONFIG;
  const session = C.requireSession(['timer.html']);
  if (!session) return;

  const SW_STORE_KEY = 'sandhyakala_sw_state_v1_' + (session.user || 'timer');
  const HIST_STORE_KEY = 'sandhyakala_timer_hist_v1_' + (session.user || 'timer');

  const state = {
    tingkat: 'SMP/MTs',
    parityFilter: 'all',
    allParticipants: [],
    filteredParticipants: [],
    currentNo: null,
    activeSlot: session.timerSlot === 2 ? 2 : 1, // 1 = G6 (PBB), 2 = G7 (Vafor)
    canSwitchSlot: session.timerSlot === 'both',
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
      ? { label: 'Timer 2 — Vafor (Sel G7)', cell: 'G7', short: 'Vafor' }
      : { label: 'Timer 1 — PBB (Sel G6)', cell: 'G6', short: 'PBB' };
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

  function restoreSwIfAny() {
    try {
      const raw = localStorage.getItem(SW_STORE_KEY);
      if (!raw) return null;
      const saved = JSON.parse(raw);
      if (saved && (saved.running || saved.elapsedMs > 0)) {
        state.sw.running = Boolean(saved.running);
        state.sw.startedAt = Number(saved.startedAt) || Date.now();
        state.sw.elapsedMs = Number(saved.elapsedMs) || 0;
        if (state.canSwitchSlot && (saved.activeSlot === 1 || saved.activeSlot === 2)) {
          state.activeSlot = saved.activeSlot;
        }
        return saved;
      }
    } catch (_) {}
    return null;
  }

  function clearPersistedSw() {
    localStorage.removeItem(SW_STORE_KEY);
  }

  /* ==================== WAKE LOCK (HP TETAP MENYALA) ==================== */
  async function requestWakeLock() {
    const info = document.getElementById('wakeLockStatus');
    if (!('wakeLock' in navigator)) return;
    try {
      state.wakeLock = await navigator.wakeLock.request('screen');
      if (info) info.textContent = 'Layar dijaga tetap menyala selama stopwatch berjalan.';
      state.wakeLock.addEventListener('release', () => {
        state.wakeLock = null;
      });
    } catch (_) {
      // Abaikan jika browser/mode hemat daya menolak
    }
  }

  async function releaseWakeLock() {
    if (state.wakeLock) {
      try { await state.wakeLock.release(); } catch (_) {}
      state.wakeLock = null;
    }
    const info = document.getElementById('wakeLockStatus');
    if (info) info.textContent = 'Tip: Tekan Spasi di keyboard/laptop untuk Mulai/Jeda.';
  }

  /* ==================== RENDER STOPWATCH & PREVIEW ==================== */
  function renderSlotLabels() {
    const meta = getSlotMeta(state.activeSlot);
    document.getElementById('swTitle').textContent = meta.label.toUpperCase();
    document.getElementById('btnSaveStopwatch').textContent = `Simpan Waktu Stopwatch ke ${meta.cell}`;
    document.getElementById('timerRoleSub').textContent = `Target: ${meta.label}`;

    if (state.canSwitchSlot) {
      document.getElementById('slotSwitcher').classList.remove('hidden');
      document.getElementById('btnSlot1').classList.toggle('active', state.activeSlot === 1);
      document.getElementById('btnSlot2').classList.toggle('active', state.activeSlot === 2);
    }
  }

  function renderStopwatchFrame() {
    const ms = getElapsedMs();
    const totalSec = Math.floor(ms / 1000);
    const tenths = Math.floor((ms % 1000) / 100);

    const dispEl = document.getElementById('swDisplay');
    dispEl.innerHTML = `${C.formatSeconds(totalSec)}<span class="sw-tenths">.${tenths}</span>`;

    // Hitung estimasi akumulasi dengan waktu pasangan (G6 atau G7)
    const partnerStr = state.activeSlot === 1 ? state.sheetData.waktu2 : state.sheetData.waktu1;
    const partnerSec = C.parseSeconds(partnerStr);
    const currentDraftSec = ms > 0
      ? totalSec
      : C.parseSeconds(state.activeSlot === 1 ? state.sheetData.waktu1 : state.sheetData.waktu2);

    const estTotalSec = currentDraftSec + partnerSec;
    const overSec = Math.max(0, estTotalSec - C.MAX_TIME_SECONDS);
    const limitBar = document.getElementById('swLimitInfo');

    dispEl.classList.remove('warn', 'overtime');
    limitBar.classList.remove('warn', 'overtime');

    if (overSec > 0) {
      dispEl.classList.add('overtime');
      limitBar.classList.add('overtime');
      const estPen = overSec * C.OVERTIME_RATE;
      limitBar.textContent = `Estimasi Total: ${C.formatSeconds(estTotalSec)} (+${overSec} dtk → penalti ${estPen})`;
    } else if (estTotalSec >= C.MAX_TIME_SECONDS - 60) {
      dispEl.classList.add('warn');
      limitBar.classList.add('warn');
      limitBar.textContent = `Estimasi Total: ${C.formatSeconds(estTotalSec)} / 9:00 (Mendekati batas)`;
    } else {
      limitBar.textContent = `Estimasi Total: ${C.formatSeconds(estTotalSec)} / Batas 9:00`;
    }

    // Update tombol kontrol
    document.getElementById('btnSwStart').classList.toggle('hidden', state.sw.running);
    document.getElementById('btnSwStart').textContent = state.sw.elapsedMs > 0 ? 'Lanjut' : 'Mulai';
    document.getElementById('btnSwPause').classList.toggle('hidden', !state.sw.running);
    document.getElementById('btnSaveStopwatch').disabled = ms < 1000 && !state.sw.running;
  }

  function startTickLoop() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    const tick = () => {
      renderStopwatchFrame();
      if (state.sw.running) {
        state.rafId = requestAnimationFrame(tick);
      }
    };
    state.rafId = requestAnimationFrame(tick);
  }

  function renderSheetStats() {
    const d = state.sheetData;
    document.getElementById('statT1Val').textContent = d.waktu1 || '0:00';
    document.getElementById('statT1State').textContent = d.waktu1Filled ? 'Tersimpan' : 'Belum diisi';
    document.getElementById('statT2Val').textContent = d.waktu2 || '0:00';
    document.getElementById('statT2State').textContent = d.waktu2Filled ? 'Tersimpan' : 'Belum diisi';
    document.getElementById('statTotalVal').textContent = d.waktuTotal || '0:00';
    document.getElementById('statPenaltyVal').textContent = `Penalti D43: ${d.autoTimePenalty || 0}`;

    const totalSec = C.parseSeconds(d.waktuTotal);
    const isOver = totalSec > C.MAX_TIME_SECONDS || (d.autoTimePenalty || 0) < 0;
    document.getElementById('statTotalBox').classList.toggle('overtime', isOver);
    document.getElementById('sheetStatusText').textContent = d.waktuStatus || (isOver ? 'Melebihi Batas' : 'Batas Max 9:00');

    const slotFilled = state.activeSlot === 1 ? d.waktu1Filled : d.waktu2Filled;
    const slotVal = state.activeSlot === 1 ? d.waktu1 : d.waktu2;
    const chip = document.getElementById('heroSlotStatus');
    chip.className = 'chip ' + (slotFilled ? 'ok' : 'warn');
    chip.textContent = slotFilled ? `${getSlotMeta(state.activeSlot).cell}: ${slotVal}` : 'Belum Diisi';

    // Isi input manual hanya jika sedang kosong / tidak fokus
    const manualEl = document.getElementById('inputManualTime');
    if (document.activeElement !== manualEl) {
      manualEl.value = slotFilled ? slotVal : '';
    }
    renderStopwatchFrame();
  }

  function renderHeroIdentity() {
    document.getElementById('heroNo').textContent = state.currentNo ? String(state.currentNo).padStart(2, '0') : '-';
    document.getElementById('heroSchool').textContent = state.currentNo ? getCurrentSchoolName() : 'Tidak ada peserta';
    document.getElementById('heroTingkatChip').textContent = state.tingkat;
  }

  /* ==================== RIWAYAT LOKAL ==================== */
  function loadHistory() {
    try {
      return JSON.parse(localStorage.getItem(HIST_STORE_KEY) || '[]');
    } catch (_) {
      return [];
    }
  }

  function pushHistory(entry) {
    const list = loadHistory();
    list.unshift(entry);
    localStorage.setItem(HIST_STORE_KEY, JSON.stringify(list.slice(0, 5)));
    renderHistory();
  }

  function renderHistory() {
    const el = document.getElementById('historyList');
    const list = loadHistory();
    if (list.length === 0) {
      el.innerHTML = '<div style="font-size:12px; color:var(--muted); padding:6px 0;">Belum ada pengiriman waktu pada perangkat ini.</div>';
      return;
    }
    el.innerHTML = list.map(item => `
      <div class="history-item">
        <div>
          <strong>${String(item.no).padStart(2, '0')} - ${C.esc(item.sekolah)}</strong>
          <div style="font-size:11px; color:var(--muted);">${C.esc(item.tingkat)} • ${C.esc(item.cell)} • ${C.esc(item.jam)}</div>
        </div>
        <div style="text-align:right;">
          <div class="history-time">${C.esc(item.saved)}</div>
          <div style="font-size:10.5px; color:var(--muted);">Total: ${C.esc(item.total)}</div>
        </div>
      </div>
    `).join('');
  }

  /* ==================== STOPWATCH ACTIONS ==================== */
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

  function hasUnsavedSw() {
    return state.sw.running || state.sw.elapsedMs >= 1000;
  }

  /* ==================== LOAD & SAVE KE SPREADSHEET ==================== */
  function applyParityFilter(preferredNo = null) {
    if (state.parityFilter === 'odd') {
      state.filteredParticipants = state.allParticipants.filter(p => p.no % 2 !== 0);
    } else if (state.parityFilter === 'even') {
      state.filteredParticipants = state.allParticipants.filter(p => p.no % 2 === 0);
    } else {
      state.filteredParticipants = state.allParticipants.slice();
    }

    const sel = document.getElementById('selectPeserta');
    if (state.filteredParticipants.length === 0) {
      sel.innerHTML = '<option value="">(Tidak ada peserta)</option>';
      state.currentNo = null;
      renderHeroIdentity();
      return;
    }

    sel.innerHTML = state.filteredParticipants
      .map(p => `<option value="${p.no}">${String(p.no).padStart(2, '0')} - ${C.esc(p.nama)}</option>`)
      .join('');

    const found = preferredNo && state.filteredParticipants.some(p => p.no === Number(preferredNo));
    state.currentNo = found ? Number(preferredNo) : state.filteredParticipants[0].no;
    sel.value = String(state.currentNo);
    renderHeroIdentity();
  }

  async function loadParticipants(preferredNo = null) {
    C.setLoading(true, 'Memuat daftar peserta...');
    try {
      const res = await C.apiCall({
        action: 'getParticipants',
        tingkat: state.tingkat,
        parity: 'all'
      });
      state.allParticipants = res.participants || [];
      applyParityFilter(preferredNo);
      if (state.currentNo) {
        await loadTimerData(state.currentNo);
      }
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function loadTimerData(noUrut) {
    C.setLoading(true, `Membaca waktu No. ${noUrut}...`);
    try {
      const res = await C.apiCall({
        action: 'getTimerData',
        tingkat: state.tingkat,
        noUrut: noUrut
      });
      state.sheetData = res;
      renderHeroIdentity();
      renderSheetStats();
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function saveTimeValue(timeRaw, fromStopwatch = false) {
    if (!state.currentNo) {
      C.showToast('Pilih peserta terlebih dahulu.', true);
      return;
    }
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

    C.setLoading(true, `Menyimpan waktu ke ${meta.cell}...`);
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
      document.getElementById('inputManualTime').value = check.value;
      if (fromStopwatch) swReset(true);

      renderSheetStats();
      const now = new Date();
      pushHistory({
        no: state.currentNo,
        sekolah,
        tingkat: state.tingkat,
        cell: meta.cell,
        saved: check.value,
        total: res.waktuTotal,
        jam: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0')
      });
      C.showToast(res.message);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  function stepParticipant(delta) {
    const idx = state.filteredParticipants.findIndex(p => p.no === state.currentNo);
    const next = state.filteredParticipants[idx + delta];
    if (!next) return;
    if (hasUnsavedSw() && !confirm('Stopwatch masih berisi waktu yang belum disimpan. Pindah peserta dan reset?')) {
      return;
    }
    swReset(true);
    state.currentNo = next.no;
    document.getElementById('selectPeserta').value = String(next.no);
    loadTimerData(next.no);
  }

  /* ==================== INIT & EVENTS ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('operatorBadge').textContent = session.user || session.role;
    renderSlotLabels();
    renderHistory();

    // Pulihkan stopwatch bila halaman tidak sengaja ter-refresh
    const restored = restoreSwIfAny();
    if (restored && restored.tingkat) {
      state.tingkat = restored.tingkat;
      document.getElementById('selectTingkat').value = state.tingkat;
    }

    loadParticipants(restored ? restored.noUrut : null).then(() => {
      if (state.sw.running) {
        requestWakeLock();
        startTickLoop();
      } else {
        renderStopwatchFrame();
      }
    });

    // Re-acquire Wake Lock jika tab dibuka kembali saat stopwatch berjalan
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && state.sw.running) {
        requestWakeLock();
        renderStopwatchFrame();
      }
    });

    document.getElementById('btnLogout').addEventListener('click', () => {
      if (hasUnsavedSw() && !confirm('Stopwatch belum disimpan. Yakin keluar?')) return;
      clearPersistedSw();
      releaseWakeLock();
      C.logout();
    });

    document.getElementById('selectTingkat').addEventListener('change', (e) => {
      if (hasUnsavedSw() && !confirm('Stopwatch belum disimpan. Ganti tingkatan dan reset stopwatch?')) {
        e.target.value = state.tingkat;
        return;
      }
      swReset(true);
      state.tingkat = e.target.value;
      loadParticipants();
    });

    document.querySelectorAll('.parity-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        if (hasUnsavedSw() && !confirm('Stopwatch belum disimpan. Ganti filter peserta?')) return;
        document.querySelectorAll('.parity-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.parityFilter = btn.dataset.parity;
        const prevNo = state.currentNo;
        applyParityFilter(prevNo);
        if (state.currentNo && state.currentNo !== prevNo) {
          swReset(true);
          loadTimerData(state.currentNo);
        }
      });
    });

    document.getElementById('selectPeserta').addEventListener('change', (e) => {
      const nextNo = parseInt(e.target.value, 10);
      if (!nextNo) return;
      if (hasUnsavedSw() && !confirm('Stopwatch belum disimpan. Ganti peserta dan reset?')) {
        e.target.value = String(state.currentNo);
        return;
      }
      swReset(true);
      state.currentNo = nextNo;
      loadTimerData(nextNo);
    });

    document.getElementById('btnPrevPeserta').addEventListener('click', () => stepParticipant(-1));
    document.getElementById('btnNextPeserta').addEventListener('click', () => stepParticipant(1));
    document.getElementById('btnReloadPeserta').addEventListener('click', () => {
      if (state.currentNo) loadTimerData(state.currentNo);
    });

    // Slot switcher (hanya aktif untuk akun Timer umum)
    if (state.canSwitchSlot) {
      document.getElementById('btnSlot1').addEventListener('click', () => {
        state.activeSlot = 1;
        renderSlotLabels();
        renderSheetStats();
      });
      document.getElementById('btnSlot2').addEventListener('click', () => {
        state.activeSlot = 2;
        renderSlotLabels();
        renderSheetStats();
      });
    }

    // Stopwatch controls
    document.getElementById('btnSwStart').addEventListener('click', swStart);
    document.getElementById('btnSwPause').addEventListener('click', swPause);
    document.getElementById('btnSwReset').addEventListener('click', () => swReset(false));
    document.getElementById('btnSaveStopwatch').addEventListener('click', () => {
      saveTimeValue(getSwTimeStr(), true);
    });

    // Simpan waktu manual
    document.getElementById('btnSaveManual').addEventListener('click', () => {
      saveTimeValue(document.getElementById('inputManualTime').value, false);
    });

    document.getElementById('btnClearHistory').addEventListener('click', () => {
      if (!confirm('Hapus riwayat pengiriman lokal di perangkat ini? (Data Spreadsheet tetap aman)')) return;
      localStorage.removeItem(HIST_STORE_KEY);
      renderHistory();
    });

    // Shortcut spasi untuk Mulai/Jeda stopwatch
    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (state.sw.running) swPause();
        else swStart();
      }
    });
  });
})();
