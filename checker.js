(function () {
  const C = window.APP_CONFIG;
  const session = C.requireSession(['checker.html']);
  if (!session) return;

  const CHECKER_ITEMS = C.PENALTY.PERINGKAT.filter(it => it.checker);

  const state = {
    tingkat: 'SMP/MTs',
    parityFilter: 'all',
    allParticipants: [],
    filteredParticipants: [],
    currentNo: null,
    checklist: Array(C.RUBRIC.PBB.length).fill(0), // 0=belum, 1=ada, -1=terlewat
    penalties: {}, // id -> total poin negatif
    notes: '',
    dirty: false
  };

  function resetDraft() {
    state.checklist = Array(C.RUBRIC.PBB.length).fill(0);
    state.penalties = {};
    CHECKER_ITEMS.forEach(it => { state.penalties[it.id] = 0; });
    state.notes = '';
    state.dirty = false;
  }

  function getCurrentSchool() {
    const p = state.allParticipants.find(x => x.no === state.currentNo);
    return p ? p.nama : '-';
  }

  function renderHero() {
    document.getElementById('heroNo').textContent = state.currentNo ? String(state.currentNo).padStart(2, '0') : '-';
    document.getElementById('heroSchool').textContent = state.currentNo ? getCurrentSchool() : 'Tidak ada peserta';
    document.getElementById('heroTingkatChip').textContent = state.tingkat;
  }

  function renderChecklist() {
    const el = document.getElementById('checklistContainer');
    el.innerHTML = C.RUBRIC.PBB.map((item, idx) => {
      const val = state.checklist[idx];
      const cls = val === 1 ? ' done' : (val === -1 ? ' missed' : '');
      return `
        <div class="check-item${cls}">
          <div class="check-title">${item.no}. ${C.esc(item.name)}</div>
          <div class="check-btns">
            <button type="button" class="chk-btn is-ok${val === 1 ? ' active' : ''}" data-idx="${idx}" data-val="1">&#10003; Ada</button>
            <button type="button" class="chk-btn is-miss${val === -1 ? ' active' : ''}" data-idx="${idx}" data-val="-1">&#10005; Lewat</button>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderPenalties() {
    const el = document.getElementById('penaltyContainer');
    el.innerHTML = CHECKER_ITEMS.map(item => {
      const total = Number(state.penalties[item.id]) || 0;
      const qty = total !== 0 ? Math.abs(Math.round(total / item.rate)) : 0;
      return `
        <div class="penalty-item${total < 0 ? ' active-pen' : ''}">
          <div class="pen-left">
            <div class="pen-name">${item.no}. ${C.esc(item.name)}</div>
            <div class="pen-unit">${C.esc(item.unit)}</div>
          </div>
          <div class="pen-right">
            <div class="qty-stepper">
              <button type="button" class="step-btn" data-step="-1" data-id="${item.id}" data-rate="${item.rate}">&minus;</button>
              <input type="number" min="0" step="1" class="pen-qty" value="${qty}" data-id="${item.id}" data-rate="${item.rate}" />
              <button type="button" class="step-btn" data-step="1" data-id="${item.id}" data-rate="${item.rate}">+</button>
            </div>
            <div class="pen-total">${total}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function updateCounters() {
    const done = state.checklist.filter(v => v === 1).length;
    const miss = state.checklist.filter(v => v === -1).length;
    const sumPen = CHECKER_ITEMS.reduce((acc, it) => acc + (Number(state.penalties[it.id]) || 0), 0);

    document.getElementById('chkStatDone').textContent = `Ada: ${done}`;
    document.getElementById('chkStatMiss').textContent = `Lewat: ${miss}`;
    document.getElementById('chkStatPen').textContent = `Penalti: ${sumPen}`;
    document.getElementById('penaltyBadge').textContent = `Total: ${sumPen}`;
    document.getElementById('footDone').textContent = `${done}/${C.RUBRIC.PBB.length}`;
    document.getElementById('footMiss').textContent = String(miss);
    document.getElementById('footPen').textContent = String(sumPen);
  }

  function applyParity(preferredNo = null) {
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
      renderHero();
      return;
    }

    sel.innerHTML = state.filteredParticipants
      .map(p => `<option value="${p.no}">${String(p.no).padStart(2, '0')} - ${C.esc(p.nama)}</option>`)
      .join('');

    const found = preferredNo && state.filteredParticipants.some(p => p.no === Number(preferredNo));
    state.currentNo = found ? Number(preferredNo) : state.filteredParticipants[0].no;
    sel.value = String(state.currentNo);
    renderHero();
  }

  async function loadParticipants() {
    C.setLoading(true, 'Memuat daftar peserta...');
    try {
      const res = await C.apiCall({ action: 'getParticipants', tingkat: state.tingkat, parity: 'all' });
      state.allParticipants = res.participants || [];
      applyParity();
      if (state.currentNo) await loadCheckerData(state.currentNo);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function loadCheckerData(noUrut) {
    C.setLoading(true, `Membaca data Checker No. ${noUrut}...`);
    try {
      const res = await C.apiCall({
        action: 'getParticipantData',
        tingkat: state.tingkat,
        noUrut: noUrut,
        includeCheckerLog: true
      });
      resetDraft();
      const penP = (res.penalties && res.penalties.PERINGKAT) || {};
      CHECKER_ITEMS.forEach(it => {
        state.penalties[it.id] = Number(penP[it.id]) || 0;
      });

      const banner = document.getElementById('lastLogBanner');
      if (res.checkerLog) {
        if (Array.isArray(res.checkerLog.checklist) && res.checkerLog.checklist.length === C.RUBRIC.PBB.length) {
          state.checklist = res.checkerLog.checklist;
        }
        state.notes = res.checkerLog.notes || '';
        banner.textContent = `Riwayat terakhir oleh ${res.checkerLog.operator || 'Checker'} telah dimuat.`;
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }

      document.getElementById('inputNotes').value = state.notes;
      renderHero();
      renderChecklist();
      renderPenalties();
      updateCounters();
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function saveChecker() {
    if (!state.currentNo) return;
    const sekolah = getCurrentSchool();
    if (!confirm(`Simpan data Checker untuk No. ${state.currentNo} - ${sekolah}?`)) return;

    C.setLoading(true, 'Menyimpan data Checker...');
    try {
      const res = await C.apiCall({
        action: 'saveChecker',
        tingkat: state.tingkat,
        noUrut: state.currentNo,
        operator: session.user,
        sekolah: sekolah,
        penalties: state.penalties,
        checklist: state.checklist,
        notes: document.getElementById('inputNotes').value.trim()
      });
      state.dirty = false;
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
    if (state.dirty && !confirm('Ada perubahan Checker belum disimpan. Pindah peserta?')) return;
    state.currentNo = next.no;
    document.getElementById('selectPeserta').value = String(next.no);
    loadCheckerData(next.no);
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('operatorBadge').textContent = session.user || session.role;
    resetDraft();
    renderChecklist();
    renderPenalties();
    updateCounters();
    loadParticipants();

    document.getElementById('btnLogout').addEventListener('click', () => {
      if (state.dirty && !confirm('Perubahan belum disimpan. Yakin keluar?')) return;
      C.logout();
    });

    document.getElementById('selectTingkat').addEventListener('change', (e) => {
      if (state.dirty && !confirm('Perubahan belum disimpan. Ganti tingkatan?')) {
        e.target.value = state.tingkat;
        return;
      }
      state.tingkat = e.target.value;
      loadParticipants();
    });

    document.querySelectorAll('.parity-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.dirty && !confirm('Perubahan belum disimpan. Ganti filter peserta?')) return;
        document.querySelectorAll('.parity-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.parityFilter = btn.dataset.parity;
        const prev = state.currentNo;
        applyParity(prev);
        if (state.currentNo && state.currentNo !== prev) loadCheckerData(state.currentNo);
      });
    });

    document.getElementById('selectPeserta').addEventListener('change', (e) => {
      const nextNo = parseInt(e.target.value, 10);
      if (!nextNo) return;
      if (state.dirty && !confirm('Perubahan belum disimpan. Pindah peserta?')) {
        e.target.value = String(state.currentNo);
        return;
      }
      state.currentNo = nextNo;
      loadCheckerData(nextNo);
    });

    document.getElementById('btnPrevPeserta').addEventListener('click', () => stepParticipant(-1));
    document.getElementById('btnNextPeserta').addEventListener('click', () => stepParticipant(1));
    document.getElementById('btnReloadPeserta').addEventListener('click', () => {
      if (state.currentNo) loadCheckerData(state.currentNo);
    });

    document.getElementById('btnAllOk').addEventListener('click', () => {
      state.checklist = Array(C.RUBRIC.PBB.length).fill(1);
      state.dirty = true;
      renderChecklist();
      updateCounters();
    });

    document.getElementById('btnResetChk').addEventListener('click', () => {
      if (!confirm('Reset seluruh checklist 21 aba-aba?')) return;
      state.checklist = Array(C.RUBRIC.PBB.length).fill(0);
      state.dirty = true;
      renderChecklist();
      updateCounters();
    });

    document.getElementById('checklistContainer').addEventListener('click', (e) => {
      const btn = e.target.closest('.chk-btn');
      if (!btn) return;
      const idx = Number(btn.dataset.idx);
      const val = Number(btn.dataset.val);
      state.checklist[idx] = state.checklist[idx] === val ? 0 : val;
      state.dirty = true;
      renderChecklist();
      updateCounters();
    });

    document.getElementById('penaltyContainer').addEventListener('click', (e) => {
      const btn = e.target.closest('.step-btn');
      if (!btn) return;
      const id = btn.dataset.id;
      const rate = Number(btn.dataset.rate);
      const delta = Number(btn.dataset.step);
      const curQty = Math.abs(Math.round((Number(state.penalties[id]) || 0) / rate));
      const nextQty = Math.max(0, curQty + delta);
      state.penalties[id] = nextQty * rate;
      state.dirty = true;
      renderPenalties();
      updateCounters();
    });

    document.getElementById('penaltyContainer').addEventListener('input', (e) => {
      const inp = e.target.closest('.pen-qty');
      if (!inp) return;
      const id = inp.dataset.id;
      const rate = Number(inp.dataset.rate);
      const qty = Math.max(0, parseInt(inp.value, 10) || 0);
      state.penalties[id] = qty * rate;
      state.dirty = true;
      const totalBox = inp.closest('.penalty-item').querySelector('.pen-total');
      if (totalBox) totalBox.textContent = state.penalties[id];
      inp.closest('.penalty-item').classList.toggle('active-pen', state.penalties[id] < 0);
      updateCounters();
    });

    document.getElementById('inputNotes').addEventListener('input', (e) => {
      state.notes = e.target.value;
      state.dirty = true;
    });

    document.getElementById('btnSaveChecker').addEventListener('click', saveChecker);
  });
})();
