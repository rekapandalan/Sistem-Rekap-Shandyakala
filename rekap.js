(function () {
  const C = window.APP_CONFIG;
  const session = C.requireSession(['rekap.html']);
  if (!session) return;

  // Terapkan tema Merah (Ganjil) atau Biru (Genap)
  document.body.classList.add('theme-' + (session.theme || (session.parity === 'even' ? 'genap' : 'ganjil')));

  const TAB_DEF = {
    j1: ['PBB', 'DANPAS_PBB'],
    j2: ['PBB', 'DANPAS_PBB'],
    j3: ['VARIASI', 'FORMASI', 'DANPAS_VAFOR'],
    j4: ['VARIASI', 'FORMASI', 'DANPAS_VAFOR'],
    kostum: ['KOSTUM', 'MAKEUP']
  };
  const ALL_FORM_KEYS = ['j1', 'j2', 'j3', 'j4', 'kostum', 'pengurangan'];

  const state = {
    tingkat: 'SMP/MTs',
    participants: [],
    currentNo: null,
    activeTab: 'j1',
    waktu1: '0:00',
    waktu2: '0:00',
    scores: createEmptyScores(),
    penalties: createEmptyPenalties(),
    checkerLog: null,
    lockedTabs: {},
    dirtyTabs: new Set(),
    cache: new Map(), // key: `${tingkat}|${no}` -> snapshot
    keyBuf: ''
  };

  function createEmptyScores() {
    return {
      j1: { PBB: Array(21).fill(null), DANPAS_PBB: Array(6).fill(null) },
      j2: { PBB: Array(21).fill(null), DANPAS_PBB: Array(6).fill(null) },
      j3: { VARIASI: Array(10).fill(null), FORMASI: Array(13).fill(null), DANPAS_VAFOR: Array(5).fill(null) },
      j4: { VARIASI: Array(10).fill(null), FORMASI: Array(13).fill(null), DANPAS_VAFOR: Array(5).fill(null) },
      kostum: { KOSTUM: Array(5).fill(null), MAKEUP: Array(5).fill(null) }
    };
  }

  function createEmptyPenalties() {
    const p = { PERINGKAT: {}, UMUM: {} };
    C.PENALTY.PERINGKAT.forEach(it => { p.PERINGKAT[it.id] = 0; });
    C.PENALTY.UMUM.forEach(it => { p.UMUM[it.id] = 0; });
    return p;
  }

  function cacheKey(tingkat, no) {
    return tingkat + '|' + Number(no);
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getSchoolName() {
    const p = state.participants.find(x => x.no === state.currentNo);
    return p ? p.nama : '-';
  }

  /* ==================== TIME & OVERTIME ==================== */
  function computeOvertime() {
    const totalSec = C.parseSeconds(state.waktu1) + C.parseSeconds(state.waktu2);
    const overSec = Math.max(0, totalSec - C.MAX_TIME_SECONDS);
    return { totalSec, overSec, penalty: overSec * C.OVERTIME_RATE };
  }

  function updateTimerUI() {
    const { totalSec, overSec, penalty } = computeOvertime();
    document.getElementById('timerTotalVal').textContent = C.formatSeconds(totalSec);
    document.getElementById('timerTotalBox').classList.toggle('overtime', overSec > 0);
    const hint = document.getElementById('overtimeHint');
    if (overSec > 0) {
      hint.textContent = `Lewat batas 9:00 (+${overSec} dtk) → Penalti otomatis: ${penalty} poin`;
      hint.classList.remove('hidden');
    } else {
      hint.classList.add('hidden');
    }
    const autoBox = document.getElementById('pen-total-p3');
    if (autoBox) autoBox.textContent = String(penalty);
    recalcTotals();
  }

  /* ==================== RENDERING ==================== */
  function renderHero() {
    document.getElementById('heroNo').textContent = state.currentNo ? String(state.currentNo).padStart(2, '0') : '-';
    document.getElementById('heroSchool').textContent = state.currentNo ? getSchoolName() : 'Tidak ada peserta';
    document.getElementById('heroTingkatChip').textContent = state.tingkat;

    const savedCount = ALL_FORM_KEYS.filter(k => Boolean(state.lockedTabs[k])).length;
    const prog = document.getElementById('heroProgress');
    prog.textContent = `${savedCount} / 6 Form Tersimpan`;
    prog.className = 'chip ' + (savedCount === 6 ? 'ok' : (savedCount > 0 ? 'warn' : 'danger'));

    ALL_FORM_KEYS.forEach(k => {
      const btn = document.querySelector(`.tab-btn[data-tab="${k}"]`);
      if (btn) btn.classList.toggle('saved-tab', Boolean(state.lockedTabs[k]) && !state.dirtyTabs.has(k));
    });
  }

  function renderRubricSection(tabKey, aspekKey) {
    const container = document.getElementById(`list-${tabKey}-${aspekKey}`);
    if (!container) return;
    const locked = Boolean(state.lockedTabs[tabKey]);
    const items = C.RUBRIC[aspekKey];
    const arr = state.scores[tabKey][aspekKey];

    container.innerHTML = items.map((item, idx) => {
      const cur = arr[idx];
      const isZero = cur === 0;
      const cls = isZero ? ' zero-scored' : (cur !== null ? ' scored' : '');
      const lockCls = locked ? ' locked' : '';
      const caps = item.options.map(opt => {
        const active = cur === opt ? ' active' : '';
        return `<button type="button" class="cap-btn${active}" ${locked ? 'disabled' : ''} data-tab="${tabKey}" data-aspek="${aspekKey}" data-idx="${idx}" data-val="${opt}">${opt}</button>`;
      }).join('');

      return `
        <div class="rubric-card${cls}${lockCls}" tabindex="0" data-card-tab="${tabKey}" data-card-aspek="${aspekKey}" data-card-idx="${idx}">
          <div class="rubric-info">
            <div class="rubric-title">${item.no}. ${C.esc(item.name)}${isZero ? '<span class="zero-pill">0 (Tanpa Vafor)</span>' : ''}</div>
            <div class="rubric-meta">Max: ${item.max} / juri</div>
          </div>
          <div class="capsules">${caps}</div>
        </div>
      `;
    }).join('');
  }

  function renderTabContent(tabKey) {
    if (TAB_DEF[tabKey]) {
      const locked = Boolean(state.lockedTabs[tabKey]);
      const lockBar = document.getElementById(`lock-${tabKey}`);
      const saveBtn = document.getElementById(`btnSave-${tabKey}`);
      const tvBtn = document.getElementById(`btnTanpaVafor-${tabKey}`);
      if (lockBar) lockBar.classList.toggle('hidden', !locked);
      if (saveBtn) saveBtn.disabled = locked;
      if (tvBtn) tvBtn.disabled = locked;
      TAB_DEF[tabKey].forEach(aspekKey => renderRubricSection(tabKey, aspekKey));
    }
    if (tabKey === 'pengurangan') renderPenalties();
  }

  function renderPenalties() {
    const locked = Boolean(state.lockedTabs.pengurangan);
    document.getElementById('lock-pengurangan').classList.toggle('hidden', !locked);
    document.getElementById('btnSave-pengurangan').disabled = locked;

    const noteBanner = document.getElementById('checkerNoteBanner');
    if (state.checkerLog && state.checkerLog.notes) {
      noteBanner.textContent = `Catatan Checker (${state.checkerLog.operator || '-'}): ${state.checkerLog.notes}`;
      noteBanner.classList.remove('hidden');
    } else {
      noteBanner.classList.add('hidden');
    }

    ['PERINGKAT', 'UMUM'].forEach(group => {
      const el = document.getElementById(`list-pen-${group}`);
      el.innerHTML = C.PENALTY[group].map(item => {
        if (item.auto) {
          const { penalty } = computeOvertime();
          return `
            <div class="penalty-item${penalty < 0 ? ' active-pen' : ''}">
              <div class="pen-left">
                <div class="pen-name">${item.no}. ${C.esc(item.name)}</div>
                <div class="pen-unit">${C.esc(item.unit)} (Otomatis dari Waktu)</div>
              </div>
              <div class="pen-right">
                <span class="chip">AUTO</span>
                <div class="pen-total" id="pen-total-${item.id}">${penalty}</div>
              </div>
            </div>
          `;
        }
        const total = Number(state.penalties[group][item.id]) || 0;
        const qty = total !== 0 ? Math.abs(Math.round(total / item.rate)) : 0;
        const presets = (item.presets || []).map(p =>
          `<button type="button" class="preset-btn" ${locked ? 'disabled' : ''} data-group="${group}" data-id="${item.id}" data-rate="${item.rate}" data-qty="${p}">${p}</button>`
        ).join('');
        return `
          <div class="penalty-item${total < 0 ? ' active-pen' : ''}" id="pen-row-${item.id}">
            <div class="pen-left">
              <div class="pen-name">${item.no}. ${C.esc(item.name)}</div>
              <div class="pen-unit">${C.esc(item.unit)}</div>
            </div>
            <div class="pen-right">
              <div class="preset-row">${presets}</div>
              <input type="number" min="0" step="1" class="pen-qty" ${locked ? 'disabled' : ''} value="${qty}" data-group="${group}" data-id="${item.id}" data-rate="${item.rate}" />
              <div class="pen-total" id="pen-total-${item.id}">${total}</div>
            </div>
          </div>
        `;
      }).join('');
    });
  }

  function sumArr(arr) {
    return (arr || []).reduce((acc, v) => acc + (Number(v) || 0), 0);
  }
  function countArr(arr) {
    return (arr || []).filter(v => v !== null && v !== undefined).length;
  }

  function recalcTotals() {
    const j1 = sumArr(state.scores.j1.PBB) + sumArr(state.scores.j1.DANPAS_PBB);
    const j2 = sumArr(state.scores.j2.PBB) + sumArr(state.scores.j2.DANPAS_PBB);
    const j3 = sumArr(state.scores.j3.VARIASI) + sumArr(state.scores.j3.FORMASI) + sumArr(state.scores.j3.DANPAS_VAFOR);
    const j4 = sumArr(state.scores.j4.VARIASI) + sumArr(state.scores.j4.FORMASI) + sumArr(state.scores.j4.DANPAS_VAFOR);
    const km = sumArr(state.scores.kostum.KOSTUM) + sumArr(state.scores.kostum.MAKEUP);

    const f1 = countArr(state.scores.j1.PBB) + countArr(state.scores.j1.DANPAS_PBB);
    const f2 = countArr(state.scores.j2.PBB) + countArr(state.scores.j2.DANPAS_PBB);
    const f3 = countArr(state.scores.j3.VARIASI) + countArr(state.scores.j3.FORMASI) + countArr(state.scores.j3.DANPAS_VAFOR);
    const f4 = countArr(state.scores.j4.VARIASI) + countArr(state.scores.j4.FORMASI) + countArr(state.scores.j4.DANPAS_VAFOR);
    const fKm = countArr(state.scores.kostum.KOSTUM) + countArr(state.scores.kostum.MAKEUP);

    document.getElementById('badge-j1').textContent = `${f1}/27`;
    document.getElementById('badge-j2').textContent = `${f2}/27`;
    document.getElementById('badge-j3').textContent = `${f3}/28`;
    document.getElementById('badge-j4').textContent = `${f4}/28`;
    document.getElementById('badge-kostum').textContent = `${fKm}/10`;

    document.getElementById('sub-j1').textContent = `Total: ${j1} / 950`;
    document.getElementById('sub-j2').textContent = `Total: ${j2} / 950`;
    document.getElementById('sub-j3').textContent = `Total: ${j3} / 500`;
    document.getElementById('sub-j4').textContent = `Total: ${j4} / 500`;
    document.getElementById('sub-kostum').textContent = `Total: ${km} / 100`;

    const { penalty: timePen } = computeOvertime();
    let penPer = timePen;
    C.PENALTY.PERINGKAT.forEach(it => { if (!it.auto) penPer += Number(state.penalties.PERINGKAT[it.id]) || 0; });
    let penUm = 0;
    C.PENALTY.UMUM.forEach(it => { penUm += Number(state.penalties.UMUM[it.id]) || 0; });

    document.getElementById('sub-pen-peringkat').textContent = `Peringkat: ${penPer}`;
    document.getElementById('sub-pen-umum').textContent = `Umum: ${penUm}`;
    document.getElementById('badge-pengurangan').textContent = String(penPer + penUm);

    const totalPeringkat = j1 + j2 + penPer;
    const totalUmum = totalPeringkat + j3 + j4 + km + penUm;

    document.getElementById('footerPeringkat').textContent = String(totalPeringkat);
    document.getElementById('footerUmum').textContent = String(totalUmum);

    // Tab Rekap summary table
    document.getElementById('rekapSummaryBody').innerHTML = `
      <tr><td>A+B. PBB &amp; Danpas — Juri 1 (Pelda Budi Santoso)</td><td class="num">${j1}</td></tr>
      <tr><td>A+B. PBB &amp; Danpas — Juri 2 (Sertu Ladi)</td><td class="num">${j2}</td></tr>
      <tr><td>G. Pengurangan Peringkat (termasuk Waktu ${timePen})</td><td class="num" style="color:var(--rose)">${penPer}</td></tr>
      <tr class="highlight"><td>NILAI KEJUARAAN PERINGKAT (UTAMA)</td><td class="num">${totalPeringkat}</td></tr>
      <tr><td>C+D+E. Vafor &amp; Danpas — Juri 3 (Aditya Rendy)</td><td class="num">${j3}</td></tr>
      <tr><td>C+D+E. Vafor &amp; Danpas — Juri 4 (Dimas Pratama M)</td><td class="num">${j4}</td></tr>
      <tr><td>F+G. Kostum (${sumArr(state.scores.kostum.KOSTUM)}) &amp; Make Up (${sumArr(state.scores.kostum.MAKEUP)})</td><td class="num">${km}</td></tr>
      <tr><td>H. Pengurangan Umum</td><td class="num" style="color:var(--rose)">${penUm}</td></tr>
      <tr class="highlight-green"><td>NILAI SEMENTARA JUARA UMUM</td><td class="num">${totalUmum}</td></tr>
    `;

    const labels = {
      j1: 'PBB & Danpas • J1',
      j2: 'PBB & Danpas • J2',
      j3: 'Vafor & Danpas • J3',
      j4: 'Vafor & Danpas • J4',
      kostum: 'Kostum & Makeup',
      pengurangan: 'Pengurangan Poin'
    };
    document.getElementById('rekapStatusGrid').innerHTML = ALL_FORM_KEYS.map(k => {
      const ok = Boolean(state.lockedTabs[k]) && !state.dirtyTabs.has(k);
      return `<div class="status-tile ${ok ? 'ok' : 'wait'}">${labels[k]}<br><small>${ok ? 'Tersimpan' : (state.dirtyTabs.has(k) ? 'Belum disimpan' : 'Kosong / Draft')}</small></div>`;
    }).join('');

    renderHero();
  }

  function renderAll() {
    ALL_FORM_KEYS.forEach(renderTabContent);
    updateTimerUI();
  }

  /* ==================== SNAPSHOT, CACHE & PREFETCH ==================== */
  function detectLockedFromSnapshot(res) {
    const locked = {};
    Object.keys(TAB_DEF).forEach(k => {
      const filled = TAB_DEF[k].some(aspek => countArr(res.scores[k][aspek]) > 0);
      locked[k] = filled;
    });
    const anyPen =
      C.PENALTY.PERINGKAT.some(it => !it.auto && (Number(res.penalties.PERINGKAT[it.id]) || 0) !== 0) ||
      C.PENALTY.UMUM.some(it => (Number(res.penalties.UMUM[it.id]) || 0) !== 0);
    locked.pengurangan = anyPen;
    return locked;
  }

  function applySnapshot(res) {
    state.currentNo = Number(res.noUrut);
    state.waktu1 = res.waktu1 || '0:00';
    state.waktu2 = res.waktu2 || '0:00';
    state.scores = cloneData(res.scores || createEmptyScores());
    state.penalties = cloneData(res.penalties || createEmptyPenalties());
    state.checkerLog = res.checkerLog || null;
    state.lockedTabs = detectLockedFromSnapshot(res);
    state.dirtyTabs.clear();

    document.getElementById('inputTimer1').value = state.waktu1;
    document.getElementById('inputTimer2').value = state.waktu2;
    document.getElementById('timerSyncState').textContent = res.waktuStatus || 'G6 & G7';
    renderAll();
  }

  function syncCurrentToCache() {
    if (!state.currentNo) return;
    state.cache.set(cacheKey(state.tingkat, state.currentNo), {
      noUrut: state.currentNo,
      waktu1: state.waktu1,
      waktu2: state.waktu2,
      scores: cloneData(state.scores),
      penalties: cloneData(state.penalties),
      checkerLog: state.checkerLog
    });
  }

  async function prefetchAdjacent(noUrut) {
    const idx = state.participants.findIndex(p => p.no === Number(noUrut));
    const next = state.participants[idx + 1];
    if (!next) return;
    const key = cacheKey(state.tingkat, next.no);
    if (state.cache.has(key)) return;
    try {
      const res = await C.apiCall({
        action: 'getParticipantData',
        tingkat: state.tingkat,
        noUrut: next.no,
        includeCheckerLog: true
      });
      state.cache.set(key, res);
    } catch (_) {}
  }

  async function loadParticipants() {
    C.setLoading(true, 'Memuat daftar peserta...');
    try {
      const res = await C.apiCall({
        action: 'getParticipants',
        tingkat: state.tingkat,
        parity: session.parity || 'all'
      });
      state.participants = res.participants || [];
      const sel = document.getElementById('selectPeserta');
      if (state.participants.length === 0) {
        sel.innerHTML = '<option value="">(Tidak ada peserta)</option>';
        state.currentNo = null;
        renderHero();
        return;
      }
      sel.innerHTML = state.participants
        .map(p => `<option value="${p.no}">${String(p.no).padStart(2, '0')} - ${C.esc(p.nama)}</option>`)
        .join('');
      state.currentNo = state.participants[0].no;
      sel.value = String(state.currentNo);
      await loadParticipant(state.currentNo, false);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function loadParticipant(noUrut, forceRefresh = false) {
    const key = cacheKey(state.tingkat, noUrut);
    if (!forceRefresh && state.cache.has(key)) {
      applySnapshot(state.cache.get(key));
      prefetchAdjacent(noUrut);
      return;
    }
    C.setLoading(true, `Mengambil nilai No. ${noUrut}...`);
    try {
      const res = await C.apiCall({
        action: 'getParticipantData',
        tingkat: state.tingkat,
        noUrut: noUrut,
        includeCheckerLog: true
      });
      state.cache.set(key, res);
      applySnapshot(res);
      prefetchAdjacent(noUrut);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  /* ==================== SAVE HANDLERS ==================== */
  async function handleSaveTimeHeader() {
    if (!state.currentNo) return;
    const c1 = C.normalizeTime(document.getElementById('inputTimer1').value);
    const c2 = C.normalizeTime(document.getElementById('inputTimer2').value);
    if (!c1.ok) { C.showToast('Timer 1: ' + c1.error, true); return; }
    if (!c2.ok) { C.showToast('Timer 2: ' + c2.error, true); return; }

    state.waktu1 = c1.value;
    state.waktu2 = c2.value;
    document.getElementById('inputTimer1').value = c1.value;
    document.getElementById('inputTimer2').value = c2.value;

    C.setLoading(true, 'Menyimpan waktu ke G6 & G7...');
    try {
      const res = await C.apiCall({
        action: 'saveTimer',
        tingkat: state.tingkat,
        noUrut: state.currentNo,
        slot: 'both',
        waktu1: c1.value,
        waktu2: c2.value,
        operator: session.user,
        sekolah: getSchoolName()
      });
      document.getElementById('timerSyncState').textContent = res.waktuStatus || 'Tersimpan';
      syncCurrentToCache();
      updateTimerUI();
      C.showToast(res.message);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function handleSaveTab(tabKey, markTanpaVafor = false) {
    if (!state.currentNo) return;
    C.setLoading(true, markTanpaVafor ? `Menyimpan Tanpa Vafor (${tabKey.toUpperCase()})...` : `Menyimpan Tab ${tabKey.toUpperCase()}...`);
    try {
      const payloadData = tabKey === 'pengurangan' ? state.penalties : state.scores[tabKey];
      const res = await C.apiCall({
        action: 'saveTab',
        tingkat: state.tingkat,
        noUrut: state.currentNo,
        tabKey: tabKey,
        data: payloadData,
        markTanpaVafor: markTanpaVafor
      });
      state.lockedTabs[tabKey] = true;
      state.dirtyTabs.delete(tabKey);
      if (markTanpaVafor) {
        state.penalties.UMUM.u8 = -100;
        state.lockedTabs.pengurangan = true;
        state.dirtyTabs.delete('pengurangan');
        renderPenalties();
      }
      renderTabContent(tabKey);
      recalcTotals();
      syncCurrentToCache();
      C.showToast(res.message);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  function handleTanpaVafor(tabKey) {
    if (!state.currentNo) return;
    const judgeLabel = tabKey.toUpperCase();
    if (!confirm(`Isi 0 pada seluruh item Vafor & Danpas untuk ${judgeLabel}, sekaligus mengisi pengurangan -100 di "Tidak melaksanakan varfor" (D57), lalu langsung simpan ke Spreadsheet?`)) {
      return;
    }
    TAB_DEF[tabKey].forEach(aspekKey => {
      state.scores[tabKey][aspekKey] = state.scores[tabKey][aspekKey].map(() => 0);
    });
    state.penalties.UMUM.u8 = -100;
    renderTabContent(tabKey);
    renderPenalties();
    recalcTotals();
    handleSaveTab(tabKey, true);
  }

  async function handleSaveAll() {
    if (!state.currentNo) return;
    const c1 = C.normalizeTime(document.getElementById('inputTimer1').value);
    const c2 = C.normalizeTime(document.getElementById('inputTimer2').value);
    if (!c1.ok || !c2.ok) {
      C.showToast('Format waktu di header belum valid.', true);
      return;
    }
    state.waktu1 = c1.value;
    state.waktu2 = c2.value;

    C.setLoading(true, 'Menyimpan seluruh nilai ke Spreadsheet...');
    try {
      const res = await C.apiCall({
        action: 'saveAllScores',
        tingkat: state.tingkat,
        noUrut: state.currentNo,
        payload: {
          waktu1: state.waktu1,
          waktu2: state.waktu2,
          scores: state.scores,
          penalties: state.penalties
        }
      });
      state.dirtyTabs.clear();
      ALL_FORM_KEYS.forEach(k => { state.lockedTabs[k] = true; });
      renderAll();
      syncCurrentToCache();
      C.showToast(res.message);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function handleExportPdf() {
    if (!state.currentNo) return;
    if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan ke Spreadsheet. Tetap cetak PDF sesuai isi Spreadsheet saat ini?')) {
      return;
    }
    C.setLoading(true, 'Menyiapkan PDF ukuran F4...');
    try {
      const res = await C.apiCall({
        action: 'exportPdf',
        tingkat: state.tingkat,
        noUrut: state.currentNo
      });
      const bytes = atob(res.base64);
      const arr = new Uint8Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
      const blob = new Blob([arr], { type: res.mimeType || 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename || `${String(state.currentNo).padStart(2, '0')} - ${getSchoolName()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      C.showToast('PDF diunduh: ' + a.download);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  function stepParticipant(delta) {
    const idx = state.participants.findIndex(p => p.no === state.currentNo);
    const next = state.participants[idx + delta];
    if (!next) return;
    if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan yang belum disimpan. Pindah peserta?')) return;
    state.currentNo = next.no;
    document.getElementById('selectPeserta').value = String(next.no);
    loadParticipant(next.no, false);
  }

  function selectScore(tabKey, aspekKey, idx, val) {
    if (state.lockedTabs[tabKey]) return;
    const cur = state.scores[tabKey][aspekKey][idx];
    state.scores[tabKey][aspekKey][idx] = cur === val ? null : val;
    state.dirtyTabs.add(tabKey);
    renderRubricSection(tabKey, aspekKey);
    recalcTotals();
  }

  function switchTab(tabKey) {
    state.activeTab = tabKey;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabKey));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tabKey}`));
  }

  /* ==================== INIT & EVENTS ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    const parityText = session.parity === 'odd'
      ? 'MODE REKAP GANJIL • Nomor Urut Ganjil'
      : (session.parity === 'even' ? 'MODE REKAP GENAP • Nomor Urut Genap' : 'MODE REKAP LENGKAP');
    document.getElementById('parityLabel').textContent = parityText;
    document.getElementById('operatorBadge').textContent = session.user || session.role;

    loadParticipants();

    document.getElementById('btnLogout').addEventListener('click', () => {
      if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Yakin keluar?')) return;
      C.logout();
    });

    document.getElementById('selectTingkat').addEventListener('change', (e) => {
      if (state.dirtyTabs.size > 0 && !confirm('Perubahan belum disimpan akan hilang. Ganti tingkatan?')) {
        e.target.value = state.tingkat;
        return;
      }
      state.tingkat = e.target.value;
      loadParticipants();
    });

    document.getElementById('selectPeserta').addEventListener('change', (e) => {
      const nextNo = parseInt(e.target.value, 10);
      if (!nextNo) return;
      if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Ganti peserta?')) {
        e.target.value = String(state.currentNo);
        return;
      }
      state.currentNo = nextNo;
      loadParticipant(nextNo, false);
    });

    document.getElementById('btnPrevPeserta').addEventListener('click', () => stepParticipant(-1));
    document.getElementById('btnNextPeserta').addEventListener('click', () => stepParticipant(1));
    document.getElementById('btnReloadPeserta').addEventListener('click', () => {
      if (state.currentNo) loadParticipant(state.currentNo, true);
    });

    ['inputTimer1', 'inputTimer2'].forEach((id, i) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        if (i === 0) state.waktu1 = el.value; else state.waktu2 = el.value;
        updateTimerUI();
      });
    });

    document.getElementById('btnSaveTimeHeader').addEventListener('click', handleSaveTimeHeader);
    document.getElementById('btnPrintPdfHeader').addEventListener('click', handleExportPdf);
    document.getElementById('btnPrintPdfRekap').addEventListener('click', handleExportPdf);
    document.getElementById('btnSaveAllRekap').addEventListener('click', handleSaveAll);
    document.getElementById('btnSaveAllFooter').addEventListener('click', handleSaveAll);

    // Tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Save per tab
    ALL_FORM_KEYS.forEach(k => {
      const btn = document.getElementById(`btnSave-${k}`);
      if (btn) btn.addEventListener('click', () => handleSaveTab(k, false));
    });

    // Tanpa Vafor per juri
    document.getElementById('btnTanpaVafor-j3').addEventListener('click', () => handleTanpaVafor('j3'));
    document.getElementById('btnTanpaVafor-j4').addEventListener('click', () => handleTanpaVafor('j4'));

    // Unlock button
    document.addEventListener('click', (e) => {
      const ulk = e.target.closest('[data-unlock]');
      if (ulk) {
        const k = ulk.dataset.unlock;
        state.lockedTabs[k] = false;
        renderTabContent(k);
        renderHero();
        return;
      }

      const cap = e.target.closest('.cap-btn');
      if (cap) {
        const { tab, aspek, idx, val } = cap.dataset;
        selectScore(tab, aspek, Number(idx), Number(val));
        const card = document.querySelector(`.rubric-card[data-card-tab="${tab}"][data-card-aspek="${aspek}"][data-card-idx="${idx}"]`);
        if (card) card.focus();
        return;
      }

      const pre = e.target.closest('.preset-btn');
      if (pre) {
        if (state.lockedTabs.pengurangan) return;
        const { group, id, rate, qty } = pre.dataset;
        state.penalties[group][id] = Number(qty) * Number(rate);
        state.dirtyTabs.add('pengurangan');
        renderPenalties();
        recalcTotals();
      }
    });

    document.addEventListener('input', (e) => {
      const inp = e.target.closest('.pen-qty');
      if (!inp || state.lockedTabs.pengurangan) return;
      const { group, id, rate } = inp.dataset;
      const qty = Math.max(0, parseInt(inp.value, 10) || 0);
      const total = qty * Number(rate);
      state.penalties[group][id] = total;
      state.dirtyTabs.add('pengurangan');
      const box = document.getElementById(`pen-total-${id}`);
      const row = document.getElementById(`pen-row-${id}`);
      if (box) box.textContent = String(total);
      if (row) row.classList.toggle('active-pen', total < 0);
      recalcTotals();
    });

    // Keyboard shortcuts
    document.addEventListener('focusin', (e) => {
      if (e.target.closest('.rubric-card')) state.keyBuf = '';
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (ALL_FORM_KEYS.includes(state.activeTab) && !state.lockedTabs[state.activeTab]) {
          handleSaveTab(state.activeTab, false);
        }
        return;
      }

      const card = document.activeElement && document.activeElement.closest('.rubric-card');
      if (!card) return;
      const { cardTab, cardAspek, cardIdx } = card.dataset;
      if (state.lockedTabs[cardTab]) return;
      const opts = C.RUBRIC[cardAspek][Number(cardIdx)].options;

      if (e.key >= '0' && e.key <= '9') {
        state.keyBuf = (state.keyBuf + e.key).slice(-2);
      } else if (e.key === 'Enter' && state.keyBuf) {
        e.preventDefault();
        const typed = Number(state.keyBuf);
        state.keyBuf = '';
        if (opts.includes(typed)) {
          selectScore(cardTab, cardAspek, Number(cardIdx), typed);
          const cards = Array.from(document.querySelectorAll(`#panel-${cardTab} .rubric-card`));
          const next = cards[cards.findIndex(c => c.dataset.cardAspek === cardAspek && c.dataset.cardIdx === cardIdx) + 1];
          if (next) { next.focus(); next.scrollIntoView({ block: 'nearest' }); }
        } else {
          C.showToast(`Angka ${typed} tidak ada di opsi (${opts.join(', ')})`, true);
        }
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const cards = Array.from(document.querySelectorAll(`#panel-${cardTab} .rubric-card`));
        const curPos = cards.findIndex(c => c.dataset.cardAspek === cardAspek && c.dataset.cardIdx === cardIdx);
        const target = cards[curPos + (e.key === 'ArrowDown' ? 1 : -1)];
        if (target) { target.focus(); target.scrollIntoView({ block: 'nearest' }); }
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const curVal = state.scores[cardTab][cardAspek][Number(cardIdx)];
        let idxOpt = opts.indexOf(curVal);
        if (idxOpt === -1) idxOpt = e.key === 'ArrowRight' ? 0 : opts.length - 1;
        else idxOpt = Math.max(0, Math.min(opts.length - 1, idxOpt + (e.key === 'ArrowRight' ? 1 : -1)));
        selectScore(cardTab, cardAspek, Number(cardIdx), opts[idxOpt]);
        const same = document.querySelector(`.rubric-card[data-card-tab="${cardTab}"][data-card-aspek="${cardAspek}"][data-card-idx="${cardIdx}"]`);
        if (same) same.focus();
      }
    });
  });
})();
