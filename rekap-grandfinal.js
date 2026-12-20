(function () {
  const C = window.APP_CONFIG;
  const session = C.requireSession(['rekap-grandfinal.html', 'rekap.html']);
  if (!session) return;

  const STAGE = 'grandfinal';
  const PARTICIPANT_SOURCE = {
    sheet: 'DAFTAR PESERTA',
    cols: { no: 'D', smp: 'E', sma: 'F' }
  };

  const isGenap = session.theme === 'genap' || session.parity === 'even';
  document.body.classList.add(isGenap ? 'theme-genap' : 'theme-ganjil');

  const SCORE_TABS = ['j1', 'j2', 'j3', 'j4', 'kostum'];
  const ALL_FORM_KEYS = ['j1', 'j2', 'j3', 'j4', 'kostum', 'pengurangan'];

  const TAB_META = {
    j1: {
      short: 'Juri 1',
      saveLabel: 'Simpan Nilai Juri 1',
      colHeader: 'ABA-ABA / MATERI PENILAIAN',
      split: [3, 3, 2, 1],
      noPct: 4, namePct: 26, scorePct: 7,
      max: 950,
      totalItems: 27,
      sections: [
        { key: 'PBB', title: 'A. MATERI PBB (21 ABA-ABA • MAX 855)' },
        { key: 'DANPAS_PBB', title: 'B. DANPAS PBB (6 KRITERIA • MAX 95)' }
      ]
    },
    j2: {
      short: 'Juri 2',
      saveLabel: 'Simpan Nilai Juri 2',
      colHeader: 'ABA-ABA / MATERI PENILAIAN',
      split: [3, 3, 2, 1],
      noPct: 4, namePct: 26, scorePct: 7,
      max: 950,
      totalItems: 27,
      sections: [
        { key: 'PBB', title: 'A. MATERI PBB (21 ABA-ABA • MAX 855)' },
        { key: 'DANPAS_PBB', title: 'B. DANPAS PBB (6 KRITERIA • MAX 95)' }
      ]
    },
    j3: {
      short: 'Juri 3',
      saveLabel: 'Simpan Nilai Juri 3',
      colHeader: 'KRITERIA PENILAIAN',
      split: [1, 3, 2, 1],
      noPct: 4, namePct: 32, scorePct: 8,
      max: 500,
      totalItems: 28,
      sections: [
        { key: 'VARIASI', title: 'C. VARIASI (10 KRITERIA • MAX 200)' },
        { key: 'FORMASI', title: 'D. FORMASI (13 KRITERIA • MAX 250)' },
        { key: 'DANPAS_VAFOR', title: 'E. DANPAS VAFOR (5 KRITERIA • MAX 50)' }
      ]
    },
    j4: {
      short: 'Juri 4',
      saveLabel: 'Simpan Nilai Juri 4',
      colHeader: 'KRITERIA PENILAIAN',
      split: [1, 3, 2, 1],
      noPct: 4, namePct: 32, scorePct: 8,
      max: 500,
      totalItems: 28,
      sections: [
        { key: 'VARIASI', title: 'C. VARIASI (10 KRITERIA • MAX 200)' },
        { key: 'FORMASI', title: 'D. FORMASI (13 KRITERIA • MAX 250)' },
        { key: 'DANPAS_VAFOR', title: 'E. DANPAS VAFOR (5 KRITERIA • MAX 50)' }
      ]
    },
    kostum: {
      short: 'Kostum & Makeup',
      saveLabel: 'Simpan Kostum & Makeup',
      colHeader: 'KRITERIA PENILAIAN',
      split: [1, 3, 1, 0],
      noPct: 4, namePct: 42, scorePct: 9,
      max: 100,
      totalItems: 10,
      sections: [
        { key: 'KOSTUM', title: 'F. KOSTUM (5 KRITERIA • MAX 50)' },
        { key: 'MAKEUP', title: 'G. MAKE UP (5 KRITERIA • MAX 50)' }
      ]
    },
    pengurangan: {
      short: 'Pengurangan Poin',
      saveLabel: 'Simpan Pengurangan Poin'
    }
  };

  const state = {
    tingkat: 'SMP/MTs',
    participants: [],
    currentNo: null,
    activeTab: 'j1',
    waktuPbb: '0:00',
    waktuVafor: '0:00',
    scores: createEmptyScores(),
    savedScores: createEmptyScores(),
    penalties: createEmptyPenalties(),
    savedPenalties: createEmptyPenalties(),
    checkerLog: null,
    lockedTabs: {},
    savedFlags: {},
    dirtyTabs: new Set(),
    missingKeys: {},
    cursorByTab: {},
    cache: new Map(),
    keyBuf: ''
  };

  let stickyObserver = null;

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

  function cacheKey(tingkat, no) { return `${STAGE}|${tingkat}|${Number(no)}`; }
  function cloneData(obj) { return JSON.parse(JSON.stringify(obj)); }
  function sumArr(arr) { return (arr || []).reduce((a, v) => a + (Number(v) || 0), 0); }
  function countArr(arr) { return (arr || []).filter(v => v !== null && v !== undefined).length; }

  function getSchoolName() {
    const p = state.participants.find(x => x.no === state.currentNo);
    return p ? p.nama : '-';
  }

  function getParityText() {
    const pText = session.parity === 'odd' ? 'GANJIL' : (session.parity === 'even' ? 'GENAP' : 'LENGKAP');
    return `GRAND FINAL • ${pText}`;
  }

  function syncStickyHeight() {
    const el = document.getElementById(`sticky-${state.activeTab}`);
    if (el && el.offsetHeight > 0) {
      document.documentElement.style.setProperty('--subbar-h', `${el.offsetHeight}px`);
    }
  }

  function setupStickyObserver() {
    if (typeof ResizeObserver === 'undefined') return;
    stickyObserver = new ResizeObserver(() => {
      syncStickyHeight();
    });
    ALL_FORM_KEYS.forEach(k => {
      const el = document.getElementById(`sticky-${k}`);
      if (el) stickyObserver.observe(el);
    });
  }

  function getTabRows(tabKey) {
    const meta = TAB_META[tabKey];
    if (!meta || !meta.sections) return [];
    const list = [];
    let rowPos = 0;
    meta.sections.forEach(sec => {
      C.RUBRIC[sec.key].forEach((item, idx) => {
        list.push({
          rowPos: rowPos++,
          aspek: sec.key,
          idx: idx,
          item: item,
          navOpts: [0].concat(item.options)
        });
      });
    });
    return list;
  }

  function getMissingRows(tabKey) {
    return getTabRows(tabKey).filter(r => {
      const v = state.scores[tabKey][r.aspek][r.idx];
      return v === null || v === undefined;
    });
  }

  function getTabFilledCount(tabKey) {
    const meta = TAB_META[tabKey];
    if (!meta || !meta.sections) return { filled: 0, total: 0 };
    const filled = meta.sections.reduce((acc, s) => acc + countArr(state.scores[tabKey][s.key]), 0);
    return { filled, total: meta.totalItems };
  }

  /* ==================== CURSOR / HIGHLIGHT ENGINE ==================== */
  function getDefaultColIdx(tabKey) {
    const [cK, cC, cB, cSB] = TAB_META[tabKey].split;
    const totalCols = 1 + cK + cC + cB + cSB;
    return Math.floor(totalCols / 2);
  }

  function ensureCursor(tabKey) {
    const rows = getTabRows(tabKey);
    if (!rows.length) return null;
    if (!state.cursorByTab[tabKey]) {
      const firstEmpty = rows.find(r => {
        const v = state.scores[tabKey][r.aspek][r.idx];
        return v === null || v === undefined;
      });
      const startRow = firstEmpty ? firstEmpty.rowPos : 0;
      const startVal = state.scores[tabKey][rows[startRow].aspek][rows[startRow].idx];
      let startCol = getDefaultColIdx(tabKey);
      if (startVal !== null && startVal !== undefined) {
        const found = rows[startRow].navOpts.indexOf(startVal);
        if (found >= 0) startCol = found;
      }
      state.cursorByTab[tabKey] = { rowPos: startRow, colIdx: startCol };
    }
    const cur = state.cursorByTab[tabKey];
    cur.rowPos = Math.max(0, Math.min(rows.length - 1, cur.rowPos));
    const maxCol = rows[cur.rowPos].navOpts.length - 1;
    cur.colIdx = Math.max(0, Math.min(maxCol, cur.colIdx));
    return cur;
  }

  function applyCursorDOM(tabKey, scroll = false) {
    const panel = document.getElementById(`panel-${tabKey}`);
    if (!panel) return;
    panel.querySelectorAll('.is-cursor-row').forEach(el => el.classList.remove('is-cursor-row'));
    panel.querySelectorAll('.td-cursor').forEach(el => el.classList.remove('td-cursor'));
    panel.querySelectorAll('.is-cursor').forEach(el => el.classList.remove('is-cursor'));

    if (!SCORE_TABS.includes(tabKey) || state.lockedTabs[tabKey]) return;
    const cur = ensureCursor(tabKey);
    if (!cur) return;

    const row = panel.querySelector(`tr.rk-row[data-row-pos="${cur.rowPos}"]`);
    if (!row) return;
    row.classList.add('is-cursor-row');

    const btn = row.querySelector(`button.rk-cap[data-col-idx="${cur.colIdx}"]`);
    if (btn) {
      btn.classList.add('is-cursor');
      const td = btn.closest('td');
      if (td) td.classList.add('td-cursor');
    }

    if (scroll) {
      row.scrollIntoView({ block: 'nearest', behavior: 'auto' });
    }
  }

  function updateKeyBufPill() {
    SCORE_TABS.forEach(k => {
      const pill = document.getElementById(`keybuf-${k}`);
      if (!pill) return;
      if (k === state.activeTab && state.keyBuf && !state.lockedTabs[k]) {
        pill.textContent = `Ketik: ${state.keyBuf} → Enter`;
        pill.classList.remove('hidden');
      } else {
        pill.classList.add('hidden');
      }
    });
  }

  function setKeyBuf(val) {
    state.keyBuf = val;
    updateKeyBufPill();
  }

  /* ==================== TIMER ==================== */
  function computeOvertime() {
    const totalSec = C.parseSeconds(state.waktuPbb) + C.parseSeconds(state.waktuVafor);
    const overSec = Math.max(0, totalSec - C.MAX_TIME_SECONDS);
    return { totalSec, overSec, penalty: overSec * C.OVERTIME_RATE };
  }

  function updateTimerUI() {
    const { totalSec, overSec, penalty } = computeOvertime();
    document.getElementById('timerTotalVal').textContent = C.formatSeconds(totalSec);
    document.getElementById('timerTotalBox').classList.toggle('over', overSec > 0);
    const hint = document.getElementById('timerStatusHint');
    if (overSec > 0) {
      hint.textContent = `Lewat +${overSec} dtk • Penalti ${penalty}`;
      hint.classList.add('over');
    } else {
      hint.textContent = 'Aman • Tanpa minus';
      hint.classList.remove('over');
    }
    const autoBox = document.getElementById('pen-total-p3');
    if (autoBox) autoBox.textContent = String(penalty);
    recalcAndRenderSummary();
  }

  /* ==================== FULL-GRID TABLE BUILDER ==================== */
  function renderTableStructure(tabKey) {
    const meta = TAB_META[tabKey];
    const [cK, cC, cB, cSB] = meta.split;
    const totalScoreCols = 1 + cK + cC + cB + cSB;

    const colEl = document.getElementById(`col-${tabKey}`);
    const theadEl = document.getElementById(`thead-${tabKey}`);
    if (!colEl || !theadEl) return;

    let colHtml = `<col style="width:${meta.noPct}%"><col style="width:${meta.namePct}%">`;
    for (let i = 0; i < totalScoreCols; i++) {
      colHtml += `<col style="width:${meta.scorePct}%">`;
    }
    colEl.innerHTML = colHtml;

    const thK = cK > 0 ? `<th class="col-k" colspan="${cK}">K (KURANG)</th>` : '';
    const thC = cC > 0 ? `<th class="col-c" colspan="${cC}">C (CUKUP)</th>` : '';
    const thB = cB > 0 ? `<th class="col-b" colspan="${cB}">B (BAIK)</th>` : '';
    const thSB = cSB > 0 ? `<th class="col-sb" colspan="${cSB}">SB</th>` : '';

    theadEl.innerHTML = `
      <tr>
        <th class="col-no">NO</th>
        <th class="col-name">${meta.colHeader}</th>
        <th class="col-zero">0</th>
        ${thK}
        ${thC}
        ${thB}
        ${thSB}
      </tr>
    `;
  }

  function getCategoryCellClass(colIdx, split) {
    if (colIdx === 0) return 'cell-zero';
    const [cK, cC, cB, cSB] = split;
    if (colIdx <= cK) return colIdx === cK ? 'cell-k cat-k-end' : 'cell-k';
    if (colIdx <= cK + cC) return colIdx === cK + cC ? 'cell-c cat-c-end' : 'cell-c';
    if (colIdx <= cK + cC + cB) {
      return colIdx === cK + cC + cB && cSB > 0 ? 'cell-b cat-b-end' : 'cell-b';
    }
    return 'cell-sb';
  }

  function renderScoreTab(tabKey) {
    const meta = TAB_META[tabKey];
    const locked = Boolean(state.lockedTabs[tabKey]);
    const missSet = state.missingKeys[tabKey] || new Set();
    const tbody = document.getElementById(`tbody-${tabKey}`);
    if (!tbody || !meta.sections) return;

    renderTableStructure(tabKey);

    const [cK, cC, cB, cSB] = meta.split;
    const totalTableCols = 2 + 1 + cK + cC + cB + cSB;

    let html = '';
    let rowPos = 0;

    meta.sections.forEach(sec => {
      html += `<tr class="rk-sec-row"><td colspan="${totalTableCols}">${sec.title}</td></tr>`;
      const items = C.RUBRIC[sec.key];
      const arr = state.scores[tabKey][sec.key];

      items.forEach((item, idx) => {
        const cur = arr[idx];
        const isMissing = !locked && missSet.has(`${sec.key}:${idx}`);
        const navOpts = [0].concat(item.options);

        const cells = navOpts.map((val, colIdx) => {
          const catCls = getCategoryCellClass(colIdx, meta.split);
          const actCls = cur === val ? ' active' : '';
          const zCls = colIdx === 0 ? ' zero-btn' : '';
          return `
            <td class="${catCls}">
              <button type="button" class="rk-cap${zCls}${actCls}" ${locked ? 'disabled' : ''} data-tab="${tabKey}" data-aspek="${sec.key}" data-idx="${idx}" data-val="${val}" data-row-pos="${rowPos}" data-col-idx="${colIdx}">${val}</button>
            </td>
          `;
        }).join('');

        html += `
          <tr class="rk-row${cur === 0 ? ' is-zero' : ''}${isMissing ? ' is-missing' : ''}" data-row-pos="${rowPos}" data-row-aspek="${sec.key}" data-row-idx="${idx}">
            <td class="cell-no">${item.no}</td>
            <td class="cell-name" title="Maksimal ${item.max} poin">
              <span class="rk-move-title">${C.esc(item.name)}</span>${isMissing ? '<span class="rk-miss-badge">Wajib diisi</span>' : ''}
            </td>
            ${cells}
          </tr>
        `;
        rowPos++;
      });
    });

    tbody.innerHTML = html;
    syncScoreTabHeader(tabKey);
    applyCursorDOM(tabKey, false);
    if (tabKey === state.activeTab) syncStickyHeight();
  }

  function syncScoreTabHeader(tabKey) {
    const locked = Boolean(state.lockedTabs[tabKey]);
    const dirty = state.dirtyTabs.has(tabKey);
    const hasSaved = Boolean(state.savedFlags[tabKey]);
    const { filled, total } = getTabFilledCount(tabKey);
    const missing = total - filled;
    const complete = missing === 0;

    const btnSave = document.getElementById(`btnSave-${tabKey}`);
    const btnReset = document.getElementById(`btnReset-${tabKey}`);
    const btnUnlock = document.getElementById(`btnUnlock-${tabKey}`);
    const btnTv = document.getElementById(`btnTanpaVafor-${tabKey}`);
    const stPill = document.getElementById(`state-${tabKey}`);
    const progFill = document.getElementById(`prog-fill-${tabKey}`);

    if (btnSave) {
      btnSave.classList.toggle('hidden', locked);
      btnSave.classList.toggle('is-incomplete', !complete);
    }
    if (btnReset) {
      btnReset.classList.toggle('hidden', locked);
      btnReset.disabled = !dirty && (hasSaved || filled === 0);
    }
    if (btnUnlock) btnUnlock.classList.toggle('hidden', !locked);
    if (btnTv) btnTv.disabled = locked;

    if (stPill) {
      if (locked && !dirty) {
        stPill.textContent = 'Tersimpan';
        stPill.className = 'rk-pill-stat saved';
      } else if (!complete) {
        stPill.textContent = `Kurang ${missing} baris`;
        stPill.className = 'rk-pill-stat draft';
      } else {
        stPill.textContent = dirty ? 'Siap disimpan' : 'Lengkap';
        stPill.className = 'rk-pill-stat saved';
      }
    }

    if (progFill) {
      progFill.style.width = `${total > 0 ? Math.round((filled / total) * 100) : 0}%`;
      progFill.classList.toggle('draft', !locked || dirty || !complete);
    }
  }

  function updateSingleRowDOM(tabKey, aspekKey, idx, newVal) {
    const panel = document.getElementById(`panel-${tabKey}`);
    if (!panel) return;
    const row = panel.querySelector(`tr.rk-row[data-row-aspek="${aspekKey}"][data-row-idx="${idx}"]`);
    if (!row) return;

    row.classList.toggle('is-zero', newVal === 0);
    row.querySelectorAll('button.rk-cap').forEach(b => {
      b.classList.toggle('active', newVal !== null && Number(b.dataset.val) === newVal);
    });

    if (newVal !== null && newVal !== undefined) {
      row.classList.remove('is-missing');
      const badge = row.querySelector('.rk-miss-badge');
      if (badge) badge.remove();
    }
  }

  function renderPenalties() {
    const locked = Boolean(state.lockedTabs.pengurangan);
    const dirty = state.dirtyTabs.has('pengurangan');
    const btnSave = document.getElementById('btnSave-pengurangan');
    const btnReset = document.getElementById('btnReset-pengurangan');
    const btnUnlock = document.getElementById('btnUnlock-pengurangan');

    if (btnSave) btnSave.classList.toggle('hidden', locked);
    if (btnReset) {
      btnReset.classList.toggle('hidden', locked);
      btnReset.disabled = !dirty;
    }
    if (btnUnlock) btnUnlock.classList.toggle('hidden', !locked);

    const stPill = document.getElementById('state-pengurangan');
    if (locked && !dirty) {
      stPill.textContent = 'Tersimpan';
      stPill.className = 'rk-pill-stat saved';
    } else {
      stPill.textContent = dirty ? 'Belum disimpan' : 'Draft';
      stPill.className = 'rk-pill-stat draft';
    }

    const noteBanner = document.getElementById('checkerNoteBanner');
    if (state.checkerLog && state.checkerLog.notes) {
      noteBanner.textContent = `Catatan Checker (${state.checkerLog.operator || 'Petugas'}): ${state.checkerLog.notes}`;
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
            <div class="rk-pen-item${penalty < 0 ? ' active-pen' : ''}">
              <div>
                <div class="rk-pen-name">${item.no}. ${C.esc(item.name)}</div>
                <div class="rk-pen-unit">${C.esc(item.unit)} • Otomatis dari Timer PBB &amp; Vafor</div>
              </div>
              <div class="rk-pen-controls">
                <span class="rk-pill-stat total">OTOMATIS</span>
                <div class="rk-pen-total" id="pen-total-${item.id}">${penalty}</div>
              </div>
            </div>
          `;
        }
        const total = Number(state.penalties[group][item.id]) || 0;
        const qty = total !== 0 ? Math.abs(Math.round(total / item.rate)) : 0;
        const presets = (item.presets || []).map(p =>
          `<button type="button" class="rk-preset" ${locked ? 'disabled' : ''} data-group="${group}" data-id="${item.id}" data-rate="${item.rate}" data-qty="${p}">${p}</button>`
        ).join('');
        return `
          <div class="rk-pen-item${total < 0 ? ' active-pen' : ''}" id="pen-row-${item.id}">
            <div>
              <div class="rk-pen-name">${item.no}. ${C.esc(item.name)}</div>
              <div class="rk-pen-unit">${C.esc(item.unit)}</div>
            </div>
            <div class="rk-pen-controls">
              ${presets}
              <input type="number" min="0" step="1" class="rk-pen-qty" ${locked ? 'disabled' : ''} value="${qty}" data-group="${group}" data-id="${item.id}" data-rate="${item.rate}" />
              <div class="rk-pen-total" id="pen-total-${item.id}">${total}</div>
            </div>
          </div>
        `;
      }).join('');
    });
  }

  function renderHero() {
    const school = state.currentNo ? getSchoolName() : 'Tidak ada finalis';
    document.getElementById('heroNo').textContent = state.currentNo ? String(state.currentNo).padStart(2, '0') : '-';
    document.getElementById('heroSchool').textContent = school;
    document.getElementById('parityBadge').textContent = getParityText();

    const savedCount = ALL_FORM_KEYS.filter(k => Boolean(state.lockedTabs[k]) && !state.dirtyTabs.has(k)).length;
    const missingTabs = SCORE_TABS.filter(k => getMissingRows(k).length > 0).length;

    const prog = document.getElementById('heroProgress');
    prog.textContent = `${savedCount} / 6 Form Tersimpan`;
    prog.className = savedCount === 6 ? '' : 'warn';

    const bRekap = document.getElementById('badge-rekap');
    bRekap.textContent = `${savedCount}/6`;
    bRekap.classList.toggle('saved', savedCount === 6);

    const rekapLbl = document.getElementById('rekapProgLabel');
    const rekapFill = document.getElementById('rekapProgFill');
    if (rekapLbl) {
      rekapLbl.textContent = missingTabs > 0
        ? `${savedCount} / 6 tersimpan • ${missingTabs} tab belum lengkap`
        : `${savedCount} / 6 Form Tersimpan`;
    }
    if (rekapFill) {
      rekapFill.style.width = `${Math.round((savedCount / 6) * 100)}%`;
      rekapFill.classList.toggle('draft', savedCount < 6);
    }

    document.querySelectorAll('#tingkatSwitch .rk-seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tingkat === state.tingkat);
    });
  }

  function recalcAndRenderSummary() {
    const j1Pbb = sumArr(state.scores.j1.PBB);
    const j2Pbb = sumArr(state.scores.j2.PBB);
    const j1Dan = sumArr(state.scores.j1.DANPAS_PBB);
    const j2Dan = sumArr(state.scores.j2.DANPAS_PBB);

    const j3Var = sumArr(state.scores.j3.VARIASI);
    const j4Var = sumArr(state.scores.j4.VARIASI);
    const j3For = sumArr(state.scores.j3.FORMASI);
    const j4For = sumArr(state.scores.j4.FORMASI);
    const j3Dan = sumArr(state.scores.j3.DANPAS_VAFOR);
    const j4Dan = sumArr(state.scores.j4.DANPAS_VAFOR);

    const kos = sumArr(state.scores.kostum.KOSTUM);
    const mkp = sumArr(state.scores.kostum.MAKEUP);

    const j1 = j1Pbb + j1Dan;
    const j2 = j2Pbb + j2Dan;
    const j3 = j3Var + j3For + j3Dan;
    const j4 = j4Var + j4For + j4Dan;
    const km = kos + mkp;

    const { totalSec, penalty: timePen } = computeOvertime();
    let penPer = timePen;
    C.PENALTY.PERINGKAT.forEach(it => { if (!it.auto) penPer += Number(state.penalties.PERINGKAT[it.id]) || 0; });
    let penUm = 0;
    C.PENALTY.UMUM.forEach(it => { penUm += Number(state.penalties.UMUM[it.id]) || 0; });

    const totalPbb = j1Pbb + j2Pbb;
    const totalDanpasPbb = j1Dan + j2Dan;
    const totalPeringkat = j1 + j2 + penPer;
    const totalUmum = totalPeringkat + j3 + j4 + km + penUm;

    SCORE_TABS.forEach(k => {
      const { filled, total } = getTabFilledCount(k);
      const isSaved = Boolean(state.lockedTabs[k]) && !state.dirtyTabs.has(k);
      const b = document.getElementById(`badge-${k}`);
      if (b) {
        b.textContent = isSaved ? '✓' : `${filled}/${total}`;
        b.classList.toggle('saved', isSaved);
      }
      syncScoreTabHeader(k);
    });

    const penSaved = Boolean(state.lockedTabs.pengurangan) && !state.dirtyTabs.has('pengurangan');
    const bPen = document.getElementById('badge-pengurangan');
    bPen.textContent = penSaved ? '✓' : String(penPer + penUm);
    bPen.classList.toggle('saved', penSaved);

    const btnResetPen = document.getElementById('btnReset-pengurangan');
    if (btnResetPen) {
      btnResetPen.classList.toggle('hidden', Boolean(state.lockedTabs.pengurangan));
      btnResetPen.disabled = !state.dirtyTabs.has('pengurangan');
    }

    document.getElementById('sub-j1').textContent = `Total Juri 1: ${j1} / 950`;
    document.getElementById('sub-j2').textContent = `Total Juri 2: ${j2} / 950`;
    document.getElementById('sub-j3').textContent = `Total Juri 3: ${j3} / 500`;
    document.getElementById('sub-j4').textContent = `Total Juri 4: ${j4} / 500`;
    document.getElementById('sub-kostum').textContent = `Total: ${km} / 100`;
    document.getElementById('sub-pen-peringkat').textContent = `Peringkat: ${penPer}`;
    document.getElementById('sub-pen-umum').textContent = `Umum: ${penUm}`;

    document.getElementById('kpiPeringkat').textContent = String(totalPeringkat);
    document.getElementById('kpiUmum').textContent = String(totalUmum);

    const noPad = state.currentNo ? String(state.currentNo).padStart(2, '0') : '-';
    document.getElementById('rekapHeadTitle').textContent = `RINCIAN PEROLEHAN NILAI GRAND FINAL — ${getSchoolName()} (NO. ${noPad})`;
    document.getElementById('rekapHeadTime').textContent = `Waktu Tampil: ${C.formatSeconds(totalSec)}`;

    document.getElementById('rekapSummaryBody').innerHTML = `
      <tr><td class="code">A.</td><td>PBB (Juri 1: ${j1Pbb} | Juri 2: ${j2Pbb})</td><td class="max">Max 1710</td><td class="score">${totalPbb}</td></tr>
      <tr><td class="code">B.</td><td>Danpas PBB (Juri 1: ${j1Dan} | Juri 2: ${j2Dan})</td><td class="max">Max 190</td><td class="score">${totalDanpasPbb}</td></tr>
      <tr><td class="code">C.</td><td>Variasi (Juri 3: ${j3Var} | Juri 4: ${j4Var})</td><td class="max">Max 400</td><td class="score">${j3Var + j4Var}</td></tr>
      <tr><td class="code">D.</td><td>Formasi (Juri 3: ${j3For} | Juri 4: ${j4For})</td><td class="max">Max 500</td><td class="score">${j3For + j4For}</td></tr>
      <tr><td class="code">E.</td><td>Danpas Vafor (Juri 3: ${j3Dan} | Juri 4: ${j4Dan})</td><td class="max">Max 100</td><td class="score">${j3Dan + j4Dan}</td></tr>
      <tr><td class="code">F.</td><td>Kostum (Juri Tunggal)</td><td class="max">Max 50</td><td class="score">${kos}</td></tr>
      <tr><td class="code">G.</td><td>Make Up (Juri Tunggal)</td><td class="max">Max 50</td><td class="score">${mkp}</td></tr>
      <tr><td class="code">H1.</td><td>Pengurangan Juara Peringkat (termasuk waktu ${timePen})</td><td class="max">Min Peringkat</td><td class="score neg">${penPer}</td></tr>
      <tr><td class="code">H2.</td><td>Pengurangan Juara Umum</td><td class="max">Min Umum</td><td class="score neg">${penUm}</td></tr>
    `;

    document.getElementById('rekapStatusGrid').innerHTML = ALL_FORM_KEYS.map(k => {
      const ok = Boolean(state.lockedTabs[k]) && !state.dirtyTabs.has(k);
      const dirty = state.dirtyTabs.has(k);
      const miss = SCORE_TABS.includes(k) ? getMissingRows(k).length : 0;
      const label = k === 'pengurangan' ? 'Pengurangan' : TAB_META[k].short;
      const desc = ok ? 'Tersimpan ✓' : (miss > 0 ? `Kurang ${miss} baris` : (dirty ? 'Siap disimpan' : 'Draft'));
      return `
        <button type="button" class="rk-st-tile ${ok ? 'ok' : (dirty || miss > 0 ? 'dirty' : '')}" data-jump-tab="${k}">
          <strong>${label}</strong>
          <span>${desc}</span>
        </button>
      `;
    }).join('');

    const allMissing = SCORE_TABS.reduce((acc, k) => acc + getMissingRows(k).length, 0);
    document.getElementById('btnSaveAllRekap').classList.toggle('is-incomplete', allMissing > 0);

    renderHero();
    syncStickyHeight();
  }

  function renderAllTabs() {
    SCORE_TABS.forEach(renderScoreTab);
    renderPenalties();
    updateTimerUI();
  }

  /* ==================== RESET ==================== */
  function handleResetTab(tabKey) {
    if (!ALL_FORM_KEYS.includes(tabKey) || state.lockedTabs[tabKey]) return;
    const label = TAB_META[tabKey].short;
    const hasSaved = Boolean(state.savedFlags[tabKey]);

    if (tabKey === 'pengurangan') {
      if (!state.dirtyTabs.has('pengurangan')) return;
      const msg = hasSaved
        ? 'Batalkan perubahan pengurangan yang belum disimpan dan kembalikan ke data tersimpan terakhir?'
        : 'Hapus semua pengurangan yang belum disimpan?';
      if (!confirm(msg)) return;
      state.penalties = hasSaved ? cloneData(state.savedPenalties) : createEmptyPenalties();
      state.dirtyTabs.delete('pengurangan');
      if (hasSaved) state.lockedTabs.pengurangan = true;
      renderPenalties();
      recalcAndRenderSummary();
      C.showToast(hasSaved ? 'Pengurangan dikembalikan ke data tersimpan.' : 'Semua isian pengurangan yang belum disimpan telah direset.');
      return;
    }

    const { filled } = getTabFilledCount(tabKey);
    if (!state.dirtyTabs.has(tabKey) && (hasSaved || filled === 0)) return;

    const msg = hasSaved
      ? `Batalkan perubahan yang belum disimpan di ${label} dan kembalikan ke data tersimpan terakhir?`
      : `Hapus semua nilai yang belum disimpan di ${label}? Seluruh baris akan kembali kosong (data di Spreadsheet tidak berubah).`;
    if (!confirm(msg)) return;

    if (hasSaved) {
      state.scores[tabKey] = cloneData(state.savedScores[tabKey]);
      state.lockedTabs[tabKey] = true;
    } else {
      TAB_META[tabKey].sections.forEach(s => {
        state.scores[tabKey][s.key] = state.scores[tabKey][s.key].map(() => null);
      });
      state.cursorByTab[tabKey] = { rowPos: 0, colIdx: getDefaultColIdx(tabKey) };
    }

    state.dirtyTabs.delete(tabKey);
    state.missingKeys[tabKey] = new Set();
    setKeyBuf('');
    renderScoreTab(tabKey);
    if (!hasSaved) applyCursorDOM(tabKey, true);
    recalcAndRenderSummary();
    C.showToast(hasSaved
      ? `${label} dikembalikan ke data tersimpan terakhir.`
      : `Semua nilai belum disimpan di ${label} telah dihapus.`
    );
  }

  /* ==================== VALIDATION ==================== */
  function flagAndFocusMissing(tabKey, missingList) {
    state.missingKeys[tabKey] = new Set(missingList.map(m => `${m.aspek}:${m.idx}`));
    const curCol = state.cursorByTab[tabKey] ? state.cursorByTab[tabKey].colIdx : getDefaultColIdx(tabKey);
    state.cursorByTab[tabKey] = { rowPos: missingList[0].rowPos, colIdx: curCol };
    renderScoreTab(tabKey);
    applyCursorDOM(tabKey, true);
  }

  function validateTabComplete(tabKey) {
    if (!SCORE_TABS.includes(tabKey)) return true;
    const missing = getMissingRows(tabKey);
    if (missing.length === 0) {
      state.missingKeys[tabKey] = new Set();
      return true;
    }
    flagAndFocusMissing(tabKey, missing);
    const first = missing[0];
    C.showToast(
      `Belum bisa disimpan! ${TAB_META[tabKey].short} masih ada ${missing.length} baris kosong (mulai dari No. ${first.item.no} ${first.item.name}).`,
      true
    );
    return false;
  }

  /* ==================== SNAPSHOT, CACHE & PREFETCH ==================== */
  function detectLockedFromSnapshot(res) {
    const locked = {};
    SCORE_TABS.forEach(k => {
      locked[k] = TAB_META[k].sections.some(s => res.scores && res.scores[k] && countArr(res.scores[k][s.key]) > 0);
    });
    const p = (res.penalties && res.penalties.PERINGKAT) || {};
    const u = (res.penalties && res.penalties.UMUM) || {};
    locked.pengurangan =
      C.PENALTY.PERINGKAT.some(it => !it.auto && (Number(p[it.id]) || 0) !== 0) ||
      C.PENALTY.UMUM.some(it => (Number(u[it.id]) || 0) !== 0);
    return locked;
  }

  function applySnapshot(res) {
    const loadedScores = cloneData(res.scores || createEmptyScores());
    const loadedPenalties = cloneData(res.penalties || createEmptyPenalties());

    state.currentNo = Number(res.noUrut);
    state.waktuPbb = res.waktu1 || '0:00';
    state.waktuVafor = res.waktu2 || '0:00';
    state.scores = cloneData(loadedScores);
    state.savedScores = cloneData(loadedScores);
    state.penalties = cloneData(loadedPenalties);
    state.savedPenalties = cloneData(loadedPenalties);
    state.checkerLog = res.checkerLog || null;
    state.lockedTabs = detectLockedFromSnapshot(res);
    state.savedFlags = Object.assign({}, state.lockedTabs);
    state.dirtyTabs.clear();
    state.missingKeys = {};
    state.cursorByTab = {};
    setKeyBuf('');

    document.getElementById('inputTimerPbb').value = state.waktuPbb;
    document.getElementById('inputTimerVafor').value = state.waktuVafor;
    renderAllTabs();
  }

  function syncCurrentToCache() {
    if (!state.currentNo) return;
    state.cache.set(cacheKey(state.tingkat, state.currentNo), {
      noUrut: state.currentNo,
      waktu1: state.waktuPbb,
      waktu2: state.waktuVafor,
      scores: cloneData(state.savedScores),
      penalties: cloneData(state.savedPenalties),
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
        stage: STAGE,
        tingkat: state.tingkat,
        noUrut: next.no,
        includeCheckerLog: true
      });
      state.cache.set(key, res);
    } catch (_) {}
  }

  async function loadParticipants() {
    C.setLoading(true, 'Memuat daftar finalis Grand Final (Kolom D, E, F)...');
    try {
      const res = await C.apiCall({
        action: 'getParticipants',
        stage: STAGE,
        sourceSheet: PARTICIPANT_SOURCE.sheet,
        sourceCols: PARTICIPANT_SOURCE.cols,
        tingkat: state.tingkat,
        parity: session.parity || 'all'
      });
      state.participants = res.participants || [];
      const sel = document.getElementById('selectPeserta');
      if (state.participants.length === 0) {
        sel.innerHTML = '<option value="">(Tidak ada finalis)</option>';
        state.currentNo = null;
        renderHero();
        return;
      }
      sel.innerHTML = state.participants
        .map(p => `<option value="${p.no}">No. Urut ${String(p.no).padStart(2, '0')} - ${C.esc(p.nama)}</option>`)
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
    C.setLoading(true, `Mengambil nilai Grand Final No. Urut ${noUrut}...`);
    try {
      const res = await C.apiCall({
        action: 'getParticipantData',
        stage: STAGE,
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
  async function handleSaveTime() {
    if (!state.currentNo) return;
    const c1 = C.normalizeTime(document.getElementById('inputTimerPbb').value);
    const c2 = C.normalizeTime(document.getElementById('inputTimerVafor').value);
    if (!c1.ok) { C.showToast('Timer PBB: ' + c1.error, true); return; }
    if (!c2.ok) { C.showToast('Timer Vafor: ' + c2.error, true); return; }

    state.waktuPbb = c1.value;
    state.waktuVafor = c2.value;
    document.getElementById('inputTimerPbb').value = c1.value;
    document.getElementById('inputTimerVafor').value = c2.value;

    C.setLoading(true, 'Menyimpan waktu tampil Grand Final...');
    try {
      await C.apiCall({
        action: 'saveTimer',
        stage: STAGE,
        tingkat: state.tingkat,
        noUrut: state.currentNo,
        slot: 'both',
        waktu1: c1.value,
        waktu2: c2.value,
        operator: session.user,
        sekolah: getSchoolName()
      });
      syncCurrentToCache();
      updateTimerUI();
      const { totalSec } = computeOvertime();
      C.showToast(`Timer PBB (${c1.value}) & Timer Vafor (${c2.value}) tersimpan. Total: ${C.formatSeconds(totalSec)}.`);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function handleSaveTab(tabKey, markTanpaVafor = false) {
    if (!state.currentNo || !ALL_FORM_KEYS.includes(tabKey)) return;
    if (!markTanpaVafor && !validateTabComplete(tabKey)) return;

    const label = TAB_META[tabKey].short;
    C.setLoading(true, markTanpaVafor ? `Menyimpan Tanpa Vafor (${label})...` : `Menyimpan ${label} Grand Final...`);
    try {
      const payloadData = tabKey === 'pengurangan' ? state.penalties : state.scores[tabKey];
      await C.apiCall({
        action: 'saveTab',
        stage: STAGE,
        tingkat: state.tingkat,
        noUrut: state.currentNo,
        tabKey: tabKey,
        data: payloadData,
        markTanpaVafor: markTanpaVafor
      });
      state.lockedTabs[tabKey] = true;
      state.savedFlags[tabKey] = true;
      if (tabKey === 'pengurangan') {
        state.savedPenalties = cloneData(state.penalties);
      } else {
        state.savedScores[tabKey] = cloneData(state.scores[tabKey]);
      }
      state.dirtyTabs.delete(tabKey);
      state.missingKeys[tabKey] = new Set();
      setKeyBuf('');
      if (markTanpaVafor) {
        state.penalties.UMUM.u8 = -100;
        state.savedPenalties.UMUM.u8 = -100;
        state.lockedTabs.pengurangan = true;
        state.savedFlags.pengurangan = true;
        state.dirtyTabs.delete('pengurangan');
        renderPenalties();
      }
      if (tabKey === 'pengurangan') renderPenalties(); else renderScoreTab(tabKey);
      recalcAndRenderSummary();
      syncCurrentToCache();
      C.showToast(markTanpaVafor
        ? `Tanpa Vafor disimpan (${label} diisi 0 & pengurangan -100 aktif).`
        : `Nilai Grand Final ${label} berhasil disimpan.`
      );
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  function handleTanpaVafor(tabKey) {
    if (!state.currentNo) return;
    const label = TAB_META[tabKey].short;
    if (!confirm(`Isi 0 pada seluruh penilaian Vafor & Danpas untuk ${label}, sekaligus mengaktifkan pengurangan "Tidak melaksanakan varfor" (-100), lalu langsung simpan?`)) {
      return;
    }
    TAB_META[tabKey].sections.forEach(s => {
      state.scores[tabKey][s.key] = state.scores[tabKey][s.key].map(() => 0);
    });
    state.missingKeys[tabKey] = new Set();
    state.penalties.UMUM.u8 = -100;
    renderScoreTab(tabKey);
    renderPenalties();
    recalcAndRenderSummary();
    handleSaveTab(tabKey, true);
  }

  async function handleSaveAll() {
    if (!state.currentNo) return;

    for (const k of SCORE_TABS) {
      const missing = getMissingRows(k);
      if (missing.length > 0) {
        switchTab(k);
        flagAndFocusMissing(k, missing);
        const first = missing[0];
        C.showToast(
          `Belum bisa menyimpan semua form! ${TAB_META[k].short} masih ada ${missing.length} baris kosong (mulai dari No. ${first.item.no} ${first.item.name}).`,
          true
        );
        return;
      }
    }

    const c1 = C.normalizeTime(document.getElementById('inputTimerPbb').value);
    const c2 = C.normalizeTime(document.getElementById('inputTimerVafor').value);
    if (!c1.ok || !c2.ok) {
      C.showToast('Format Timer PBB atau Timer Vafor belum valid.', true);
      return;
    }
    if (!confirm(`Simpan seluruh 6 form nilai & waktu Grand Final untuk No. Urut ${state.currentNo} - ${getSchoolName()}?`)) {
      return;
    }
    state.waktuPbb = c1.value;
    state.waktuVafor = c2.value;

    C.setLoading(true, 'Menyimpan seluruh 6 form nilai Grand Final...');
    try {
      await C.apiCall({
        action: 'saveAllScores',
        stage: STAGE,
        tingkat: state.tingkat,
        noUrut: state.currentNo,
        payload: {
          waktu1: state.waktuPbb,
          waktu2: state.waktuVafor,
          scores: state.scores,
          penalties: state.penalties
        }
      });
      state.savedScores = cloneData(state.scores);
      state.savedPenalties = cloneData(state.penalties);
      state.dirtyTabs.clear();
      state.missingKeys = {};
      setKeyBuf('');
      ALL_FORM_KEYS.forEach(k => {
        state.lockedTabs[k] = true;
        state.savedFlags[k] = true;
      });
      renderAllTabs();
      syncCurrentToCache();
      C.showToast(`Seluruh 6 form nilai Grand Final No. Urut ${state.currentNo} berhasil disimpan.`);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  async function handleExportPdf() {
    if (!state.currentNo) return;
    if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Tetap cetak PDF dari data terakhir yang tersimpan?')) {
      return;
    }
    C.setLoading(true, 'Menyiapkan PDF Grand Final ukuran F4...');
    try {
      const res = await C.apiCall({
        action: 'exportPdf',
        stage: STAGE,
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
      a.download = res.filename || `GF-${String(state.currentNo).padStart(2, '0')} - ${getSchoolName()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      C.showToast('PDF Grand Final diunduh: ' + a.download);
    } catch (e) {
      C.showToast(e.message, true);
    } finally {
      C.setLoading(false);
    }
  }

  function unlockTab(tabKey) {
    if (!ALL_FORM_KEYS.includes(tabKey)) return;
    state.lockedTabs[tabKey] = false;
    setKeyBuf('');
    if (tabKey === 'pengurangan') renderPenalties(); else renderScoreTab(tabKey);
    recalcAndRenderSummary();
  }

  function switchTab(tabKey) {
    state.activeTab = tabKey;
    setKeyBuf('');
    document.querySelectorAll('.rk-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabKey));
    document.querySelectorAll('.rk-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tabKey}`));
    if (SCORE_TABS.includes(tabKey) && !state.lockedTabs[tabKey]) {
      applyCursorDOM(tabKey, false);
    }
    requestAnimationFrame(syncStickyHeight);
  }

  function setScoreValue(tabKey, aspekKey, idx, val, allowToggleOff) {
    if (state.lockedTabs[tabKey]) return;
    const cur = state.scores[tabKey][aspekKey][idx];
    const nextVal = allowToggleOff && cur === val ? null : val;
    state.scores[tabKey][aspekKey][idx] = nextVal;
    if (nextVal !== null && nextVal !== undefined && state.missingKeys[tabKey]) {
      state.missingKeys[tabKey].delete(`${aspekKey}:${idx}`);
    }
    state.dirtyTabs.add(tabKey);
    updateSingleRowDOM(tabKey, aspekKey, idx, nextVal);
    recalcAndRenderSummary();
  }

  function stepParticipant(delta) {
    const idx = state.participants.findIndex(p => p.no === state.currentNo);
    const next = state.participants[idx + delta];
    if (!next) return;
    if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Pindah finalis?')) return;
    state.currentNo = next.no;
    document.getElementById('selectPeserta').value = String(next.no);
    loadParticipant(next.no, false);
  }

  /* ==================== INIT & EVENTS ==================== */
  document.addEventListener('DOMContentLoaded', () => {
    setupStickyObserver();
    renderHero();
    syncStickyHeight();
    loadParticipants();

    window.addEventListener('resize', syncStickyHeight);

    document.getElementById('btnLogout').addEventListener('click', () => {
      if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Yakin keluar?')) return;
      C.logout();
    });

    document.querySelectorAll('#tingkatSwitch .rk-seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTingkat = btn.dataset.tingkat;
        if (targetTingkat === state.tingkat) return;
        if (state.dirtyTabs.size > 0 && !confirm('Perubahan belum disimpan akan hilang. Ganti tingkatan?')) return;
        state.tingkat = targetTingkat;
        loadParticipants();
      });
    });

    document.getElementById('selectPeserta').addEventListener('change', (e) => {
      const nextNo = parseInt(e.target.value, 10);
      if (!nextNo) return;
      if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Ganti finalis?')) {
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

    document.getElementById('inputTimerPbb').addEventListener('input', (e) => {
      state.waktuPbb = e.target.value;
      updateTimerUI();
    });
    document.getElementById('inputTimerVafor').addEventListener('input', (e) => {
      state.waktuVafor = e.target.value;
      updateTimerUI();
    });
    document.getElementById('btnSaveTime').addEventListener('click', handleSaveTime);

    document.getElementById('btnPrintPdfRekap').addEventListener('click', handleExportPdf);
    document.getElementById('btnSaveAllRekap').addEventListener('click', handleSaveAll);

    document.querySelectorAll('.rk-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    ALL_FORM_KEYS.forEach(k => {
      const sBtn = document.getElementById(`btnSave-${k}`);
      if (sBtn) sBtn.addEventListener('click', () => handleSaveTab(k, false));
    });

    document.getElementById('btnTanpaVafor-j3').addEventListener('click', () => handleTanpaVafor('j3'));
    document.getElementById('btnTanpaVafor-j4').addEventListener('click', () => handleTanpaVafor('j4'));

    document.addEventListener('click', (e) => {
      const jump = e.target.closest('[data-jump-tab]');
      if (jump) { switchTab(jump.dataset.jumpTab); return; }

      const ulk = e.target.closest('[data-unlock]');
      if (ulk) { unlockTab(ulk.dataset.unlock); return; }

      const rst = e.target.closest('[data-reset]');
      if (rst) { handleResetTab(rst.dataset.reset); return; }

      const cap = e.target.closest('.rk-cap');
      if (cap) {
        const tab = cap.dataset.tab;
        if (state.lockedTabs[tab]) return;
        const aspek = cap.dataset.aspek;
        const idx = Number(cap.dataset.idx);
        const val = Number(cap.dataset.val);
        const rowPos = Number(cap.dataset.rowPos);
        const colIdx = Number(cap.dataset.colIdx);

        setKeyBuf('');
        state.cursorByTab[tab] = { rowPos, colIdx };
        setScoreValue(tab, aspek, idx, val, true);
        applyCursorDOM(tab, false);
        cap.blur();
        return;
      }

      const pre = e.target.closest('.rk-preset');
      if (pre) {
        if (state.lockedTabs.pengurangan) return;
        const { group, id, rate, qty } = pre.dataset;
        state.penalties[group][id] = Number(qty) * Number(rate);
        state.dirtyTabs.add('pengurangan');
        renderPenalties();
        recalcAndRenderSummary();
      }
    });

    document.addEventListener('input', (e) => {
      const inp = e.target.closest('.rk-pen-qty');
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
      recalcAndRenderSummary();
    });

    /* ==================== NAVIGASI KEYBOARD 2D ==================== */
    document.addEventListener('keydown', (e) => {
      const active = document.activeElement;
      const tag = active ? active.tagName : '';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (ALL_FORM_KEYS.includes(state.activeTab) && !state.lockedTabs[state.activeTab]) {
          handleSaveTab(state.activeTab, false);
        }
        return;
      }

      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const tabKey = state.activeTab;
      if (!SCORE_TABS.includes(tabKey) || state.lockedTabs[tabKey]) return;

      const rows = getTabRows(tabKey);
      if (!rows.length) return;
      const cur = ensureCursor(tabKey);
      const curRow = rows[cur.rowPos];

      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setKeyBuf('');
        const maxCol = curRow.navOpts.length - 1;
        cur.colIdx = Math.max(0, Math.min(maxCol, cur.colIdx + (e.key === 'ArrowRight' ? 1 : -1)));
        applyCursorDOM(tabKey, true);
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setKeyBuf('');
        const nextPos = Math.max(0, Math.min(rows.length - 1, cur.rowPos + (e.key === 'ArrowDown' ? 1 : -1)));
        cur.rowPos = nextPos;
        const maxCol = rows[nextPos].navOpts.length - 1;
        cur.colIdx = Math.min(cur.colIdx, maxCol);
        applyCursorDOM(tabKey, true);
        return;
      }

      if (e.key === 'Escape') {
        setKeyBuf('');
        return;
      }

      if (e.key === 'Backspace' && state.keyBuf) {
        e.preventDefault();
        setKeyBuf(state.keyBuf.slice(0, -1));
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        setKeyBuf((state.keyBuf + e.key).slice(-2));
        return;
      }

      if ((e.key === 'Enter' || e.key === ' ') && tag === 'BUTTON' && !active.classList.contains('rk-cap')) {
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        setKeyBuf('');
        const val = curRow.navOpts[cur.colIdx];
        setScoreValue(tabKey, curRow.aspek, curRow.idx, val, false);
        applyCursorDOM(tabKey, false);
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        let chosenVal;
        if (state.keyBuf) {
          const typed = Number(state.keyBuf);
          setKeyBuf('');
          const matchIdx = curRow.navOpts.indexOf(typed);
          if (matchIdx === -1) {
            C.showToast(`Angka ${typed} tidak tersedia (pilihan: ${curRow.navOpts.join(', ')})`, true);
            return;
          }
          chosenVal = typed;
          cur.colIdx = matchIdx;
        } else {
          chosenVal = curRow.navOpts[cur.colIdx];
        }

        setScoreValue(tabKey, curRow.aspek, curRow.idx, chosenVal, false);

        if (cur.rowPos < rows.length - 1) {
          cur.rowPos += 1;
          const nextMaxCol = rows[cur.rowPos].navOpts.length - 1;
          cur.colIdx = Math.min(cur.colIdx, nextMaxCol);
          applyCursorDOM(tabKey, true);
        } else {
          applyCursorDOM(tabKey, false);
          if (getMissingRows(tabKey).length === 0) {
            C.showToast(`Semua baris ${TAB_META[tabKey].short} sudah terisi! Klik Simpan atau tekan Ctrl+S.`);
          }
        }
      }
    });
  });
})();
