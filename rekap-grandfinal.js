(function () {
  const C = window.APP_CONFIG;
  const session = C.requireSession();
  if (!session) return;

  const SCORE_TABS = ['j1', 'j2', 'j3', 'j4'];
  const ALL_FORM_KEYS = ['j1', 'j2', 'j3', 'j4', 'pengurangan'];

  const TAB_META = {
    j1: {
      short: 'Juri 1',
      colHeader: 'ABA-ABA / MATERI PENILAIAN',
      split: [3, 3, 2, 1],
      noPct: 4, namePct: 26, scorePct: 7,
      max: 950, totalItems: 27,
      sections: [
        { key: 'PBB', title: 'A. MATERI PBB (21 ABA-ABA • MAX 855)' },
        { key: 'DANPAS_PBB', title: 'B. DANPAS PBB (6 KRITERIA • MAX 95)' }
      ]
    },
    j2: {
      short: 'Juri 2',
      colHeader: 'ABA-ABA / MATERI PENILAIAN',
      split: [3, 3, 2, 1],
      noPct: 4, namePct: 26, scorePct: 7,
      max: 950, totalItems: 27,
      sections: [
        { key: 'PBB', title: 'A. MATERI PBB (21 ABA-ABA • MAX 855)' },
        { key: 'DANPAS_PBB', title: 'B. DANPAS PBB (6 KRITERIA • MAX 95)' }
      ]
    },
    j3: {
      short: 'Juri 3',
      colHeader: 'ABA-ABA / KRITERIA PENILAIAN',
      split: [3, 3, 2, 1],
      noPct: 4, namePct: 26, scorePct: 7,
      max: 1450, totalItems: 55,
      sections: [
        { key: 'PBB', title: 'A. MATERI PBB (21 ABA-ABA • MAX 855)' },
        { key: 'DANPAS_PBB', title: 'B. DANPAS PBB (6 KRITERIA • MAX 95)' },
        { key: 'VARIASI', title: 'C. VARIASI (10 KRITERIA • MAX 200)' },
        { key: 'FORMASI', title: 'D. FORMASI (13 KRITERIA • MAX 250)' },
        { key: 'DANPAS_VAFOR', title: 'E. DANPAS VAFOR (5 KRITERIA • MAX 50)' }
      ]
    },
    j4: {
      short: 'Juri 4',
      colHeader: 'ABA-ABA / KRITERIA PENILAIAN',
      split: [3, 3, 2, 1],
      noPct: 4, namePct: 26, scorePct: 7,
      max: 1450, totalItems: 55,
      sections: [
        { key: 'PBB', title: 'A. MATERI PBB (21 ABA-ABA • MAX 855)' },
        { key: 'DANPAS_PBB', title: 'B. DANPAS PBB (6 KRITERIA • MAX 95)' },
        { key: 'VARIASI', title: 'C. VARIASI (10 KRITERIA • MAX 200)' },
        { key: 'FORMASI', title: 'D. FORMASI (13 KRITERIA • MAX 250)' },
        { key: 'DANPAS_VAFOR', title: 'E. DANPAS VAFOR (5 KRITERIA • MAX 50)' }
      ]
    },
    pengurangan: { short: 'Pengurangan' }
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
    lockedTabs: {},
    savedFlags: {},
    dirtyTabs: new Set(),
    missingKeys: {},
    cursorByTab: {},
    cache: new Map(),
    keyBuf: ''
  };

  function createEmptyScores() {
    return {
      j1: { PBB: Array(21).fill(null), DANPAS_PBB: Array(6).fill(null) },
      j2: { PBB: Array(21).fill(null), DANPAS_PBB: Array(6).fill(null) },
      j3: {
        PBB: Array(21).fill(null),
        DANPAS_PBB: Array(6).fill(null),
        VARIASI: Array(10).fill(null),
        FORMASI: Array(13).fill(null),
        DANPAS_VAFOR: Array(5).fill(null)
      },
      j4: {
        PBB: Array(21).fill(null),
        DANPAS_PBB: Array(6).fill(null),
        VARIASI: Array(10).fill(null),
        FORMASI: Array(13).fill(null),
        DANPAS_VAFOR: Array(5).fill(null)
      }
    };
  }

  function createEmptyPenalties() {
    const p = { PERINGKAT: {} };
    C.PENALTY.PERINGKAT.forEach(it => { p.PERINGKAT[it.id] = 0; });
    return p;
  }

  function cacheKey(t, no) { return `${t}|${Number(no)}`; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function sumArr(a) { return (a || []).reduce((acc, v) => acc + (Number(v) || 0), 0); }
  function countArr(a) { return (a || []).filter(v => v !== null && v !== undefined).length; }

  function getSchoolName() {
    const p = state.participants.find(x => x.no === state.currentNo);
    return p ? p.nama : '-';
  }

  function syncStickyHeight() {
    const el = document.getElementById(`sticky-${state.activeTab}`);
    if (el && el.offsetHeight > 0) {
      document.documentElement.style.setProperty('--subbar-h', `${el.offsetHeight}px`);
    }
  }

  function getTabRows(tabKey) {
    const meta = TAB_META[tabKey];
    if (!meta || !meta.sections) return [];
    const list = [];
    let rowPos = 0;
    meta.sections.forEach(sec => {
      C.RUBRIC[sec.key].forEach((item, idx) => {
        list.push({ rowPos: rowPos++, aspek: sec.key, idx, item, navOpts: [0].concat(item.options) });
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
    const filled = meta.sections.reduce((acc, s) => acc + countArr(state.scores[tabKey][s.key]), 0);
    return { filled, total: meta.totalItems };
  }

  function getDefaultColIdx(tabKey) {
    const [cK, cC, cB, cSB] = TAB_META[tabKey].split;
    return Math.floor((1 + cK + cC + cB + cSB) / 2);
  }

  function ensureCursor(tabKey) {
    const rows = getTabRows(tabKey);
    if (!rows.length) return null;
    if (!state.cursorByTab[tabKey]) {
      const firstEmpty = rows.find(r => state.scores[tabKey][r.aspek][r.idx] == null);
      const startRow = firstEmpty ? firstEmpty.rowPos : 0;
      const startVal = state.scores[tabKey][rows[startRow].aspek][rows[startRow].idx];
      let startCol = getDefaultColIdx(tabKey);
      if (startVal != null) {
        const found = rows[startRow].navOpts.indexOf(startVal);
        if (found >= 0) startCol = found;
      }
      state.cursorByTab[tabKey] = { rowPos: startRow, colIdx: startCol };
    }
    const cur = state.cursorByTab[tabKey];
    cur.rowPos = Math.max(0, Math.min(rows.length - 1, cur.rowPos));
    cur.colIdx = Math.max(0, Math.min(rows[cur.rowPos].navOpts.length - 1, cur.colIdx));
    return cur;
  }

  function applyCursorDOM(tabKey, scroll = false) {
    const panel = document.getElementById(`panel-${tabKey}`);
    if (!panel) return;
    panel.querySelectorAll('.is-cursor-row,.td-cursor,.is-cursor').forEach(el => {
      el.classList.remove('is-cursor-row', 'td-cursor', 'is-cursor');
    });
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
    if (scroll) row.scrollIntoView({ block: 'nearest', behavior: 'auto' });
  }

  function setKeyBuf(val) {
    state.keyBuf = val;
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

  function getCategoryCellClass(colIdx, split) {
    if (colIdx === 0) return 'cell-zero';
    const [cK, cC, cB, cSB] = split;
    if (colIdx <= cK) return colIdx === cK ? 'cell-k cat-k-end' : 'cell-k';
    if (colIdx <= cK + cC) return colIdx === cK + cC ? 'cell-c cat-c-end' : 'cell-c';
    if (colIdx <= cK + cC + cB) return colIdx === cK + cC + cB && cSB > 0 ? 'cell-b cat-b-end' : 'cell-b';
    return 'cell-sb';
  }

  function renderScoreTab(tabKey) {
    const meta = TAB_META[tabKey];
    const locked = Boolean(state.lockedTabs[tabKey]);
    const missSet = state.missingKeys[tabKey] || new Set();
    const tbody = document.getElementById(`tbody-${tabKey}`);
    const colEl = document.getElementById(`col-${tabKey}`);
    const theadEl = document.getElementById(`thead-${tabKey}`);
    if (!tbody || !colEl || !theadEl) return;

    const [cK, cC, cB, cSB] = meta.split;
    const totalScoreCols = 1 + cK + cC + cB + cSB;
    const totalTableCols = 2 + totalScoreCols;

    let colHtml = `<col style="width:${meta.noPct}%"><col style="width:${meta.namePct}%">`;
    for (let i = 0; i < totalScoreCols; i++) colHtml += `<col style="width:${meta.scorePct}%">`;
    colEl.innerHTML = colHtml;

    theadEl.innerHTML = `
      <tr>
        <th class="col-no">NO</th>
        <th class="col-name">${meta.colHeader}</th>
        <th class="col-zero">0</th>
        <th class="col-k" colspan="${cK}">K (KURANG)</th>
        <th class="col-c" colspan="${cC}">C (CUKUP)</th>
        <th class="col-b" colspan="${cB}">B (BAIK)</th>
        <th class="col-sb" colspan="${cSB}">SB</th>
      </tr>
    `;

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

        let cells = navOpts.map((val, colIdx) => {
          const catCls = getCategoryCellClass(colIdx, meta.split);
          const actCls = cur === val ? ' active' : '';
          const zCls = colIdx === 0 ? ' zero-btn' : '';
          return `
            <td class="${catCls}">
              <button type="button" class="rk-cap${zCls}${actCls}" ${locked ? 'disabled' : ''} data-tab="${tabKey}" data-aspek="${sec.key}" data-idx="${idx}" data-val="${val}" data-row-pos="${rowPos}" data-col-idx="${colIdx}">${val}</button>
            </td>
          `;
        }).join('');

        for (let p = 0; p < totalScoreCols - navOpts.length; p++) {
          cells += `<td class="cell-empty"></td>`;
        }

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

    if (btnSave) { btnSave.classList.toggle('hidden', locked); btnSave.classList.toggle('is-incomplete', !complete); }
    if (btnReset) { btnReset.classList.toggle('hidden', locked); btnReset.disabled = !dirty && (hasSaved || filled === 0); }
    if (btnUnlock) btnUnlock.classList.toggle('hidden', !locked);
    if (btnTv) btnTv.disabled = locked;

    if (stPill) {
      if (locked && !dirty) { stPill.textContent = 'Tersimpan'; stPill.className = 'rk-pill-stat saved'; }
      else if (!complete) { stPill.textContent = `Kurang ${missing} baris`; stPill.className = 'rk-pill-stat draft'; }
      else { stPill.textContent = dirty ? 'Siap disimpan' : 'Lengkap'; stPill.className = 'rk-pill-stat saved'; }
    }
    if (progFill) {
      progFill.style.width = `${Math.round((filled / total) * 100)}%`;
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
      b.classList.toggle('active', newVal != null && Number(b.dataset.val) === newVal);
    });
    if (newVal != null) {
      row.classList.remove('is-missing');
      const badge = row.querySelector('.rk-miss-badge');
      if (badge) badge.remove();
    }
  }

  function renderPenalties() {
    const locked = Boolean(state.lockedTabs.pengurangan);
    const dirty = state.dirtyTabs.has('pengurangan');
    document.getElementById('btnSave-pengurangan').classList.toggle('hidden', locked);
    const rst = document.getElementById('btnReset-pengurangan');
    rst.classList.toggle('hidden', locked);
    rst.disabled = !dirty;
    document.getElementById('btnUnlock-pengurangan').classList.toggle('hidden', !locked);

    const stPill = document.getElementById('state-pengurangan');
    if (locked && !dirty) { stPill.textContent = 'Tersimpan'; stPill.className = 'rk-pill-stat saved'; }
    else { stPill.textContent = dirty ? 'Belum disimpan' : 'Draft'; stPill.className = 'rk-pill-stat draft'; }

    const el = document.getElementById('list-pen-PERINGKAT');
    el.innerHTML = C.PENALTY.PERINGKAT.map(item => {
      if (item.auto) {
        const { penalty } = computeOvertime();
        return `
          <div class="rk-pen-item${penalty < 0 ? ' active-pen' : ''}">
            <div>
              <div class="rk-pen-name">${item.no}. ${C.esc(item.name)}</div>
              <div class="rk-pen-unit">${C.esc(item.unit)} • Otomatis dari Timer</div>
            </div>
            <div class="rk-pen-controls">
              <span class="rk-pill-stat total">OTOMATIS</span>
              <div class="rk-pen-total" id="pen-total-${item.id}">${penalty}</div>
            </div>
          </div>
        `;
      }
      const total = Number(state.penalties.PERINGKAT[item.id]) || 0;
      const qty = total !== 0 ? Math.abs(Math.round(total / item.rate)) : 0;
      const presets = (item.presets || []).map(p =>
        `<button type="button" class="rk-preset" ${locked ? 'disabled' : ''} data-id="${item.id}" data-rate="${item.rate}" data-qty="${p}">${p}</button>`
      ).join('');
      return `
        <div class="rk-pen-item${total < 0 ? ' active-pen' : ''}" id="pen-row-${item.id}">
          <div>
            <div class="rk-pen-name">${item.no}. ${C.esc(item.name)}</div>
            <div class="rk-pen-unit">${C.esc(item.unit)}</div>
          </div>
          <div class="rk-pen-controls">
            ${presets}
            <input type="number" min="0" step="1" class="rk-pen-qty" ${locked ? 'disabled' : ''} value="${qty}" data-id="${item.id}" data-rate="${item.rate}" />
            <div class="rk-pen-total" id="pen-total-${item.id}">${total}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderHero() {
    document.getElementById('heroNo').textContent = state.currentNo ? String(state.currentNo).padStart(2, '0') : '-';
    document.getElementById('heroSchool').textContent = state.currentNo ? getSchoolName() : 'Tidak ada finalis';

    const savedCount = ALL_FORM_KEYS.filter(k => Boolean(state.lockedTabs[k]) && !state.dirtyTabs.has(k)).length;
    const missingTabs = SCORE_TABS.filter(k => getMissingRows(k).length > 0).length;

    const prog = document.getElementById('heroProgress');
    prog.textContent = `${savedCount} / 5 Form Tersimpan`;
    prog.className = savedCount === 5 ? '' : 'warn';

    const bRekap = document.getElementById('badge-rekap');
    bRekap.textContent = `${savedCount}/5`;
    bRekap.classList.toggle('saved', savedCount === 5);

    const lbl = document.getElementById('rekapProgLabel');
    const fill = document.getElementById('rekapProgFill');
    if (lbl) lbl.textContent = missingTabs > 0 ? `${savedCount} / 5 tersimpan • ${missingTabs} tab belum lengkap` : `${savedCount} / 5 Form Tersimpan`;
    if (fill) { fill.style.width = `${Math.round((savedCount / 5) * 100)}%`; fill.classList.toggle('draft', savedCount < 5); }

    document.querySelectorAll('#tingkatSwitch .rk-seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tingkat === state.tingkat);
    });
  }

  function recalcAndRenderSummary() {
    const j1Pbb = sumArr(state.scores.j1.PBB);
    const j2Pbb = sumArr(state.scores.j2.PBB);
    const j3Pbb = sumArr(state.scores.j3.PBB);
    const j4Pbb = sumArr(state.scores.j4.PBB);

    const j1Dan = sumArr(state.scores.j1.DANPAS_PBB);
    const j2Dan = sumArr(state.scores.j2.DANPAS_PBB);
    const j3DanPbb = sumArr(state.scores.j3.DANPAS_PBB);
    const j4DanPbb = sumArr(state.scores.j4.DANPAS_PBB);

    const j3Var = sumArr(state.scores.j3.VARIASI);
    const j4Var = sumArr(state.scores.j4.VARIASI);
    const j3For = sumArr(state.scores.j3.FORMASI);
    const j4For = sumArr(state.scores.j4.FORMASI);
    const j3DanV = sumArr(state.scores.j3.DANPAS_VAFOR);
    const j4DanV = sumArr(state.scores.j4.DANPAS_VAFOR);

    const { totalSec, penalty: timePen } = computeOvertime();
    let penPer = timePen;
    C.PENALTY.PERINGKAT.forEach(it => { if (!it.auto) penPer += Number(state.penalties.PERINGKAT[it.id]) || 0; });

    const totalPbb = j1Pbb + j2Pbb + j3Pbb + j4Pbb;
    const totalDanpasPbb = j1Dan + j2Dan + j3DanPbb + j4DanPbb;
    const totalVar = j3Var + j4Var;
    const totalFor = j3For + j4For;
    const totalDanV = j3DanV + j4DanV;
    const grandTotal = totalPbb + totalDanpasPbb + totalVar + totalFor + totalDanV + penPer;

    SCORE_TABS.forEach(k => {
      const { filled, total } = getTabFilledCount(k);
      const isSaved = Boolean(state.lockedTabs[k]) && !state.dirtyTabs.has(k);
      const b = document.getElementById(`badge-${k}`);
      if (b) { b.textContent = isSaved ? '✓' : `${filled}/${total}`; b.classList.toggle('saved', isSaved); }
      syncScoreTabHeader(k);
    });

    const penSaved = Boolean(state.lockedTabs.pengurangan) && !state.dirtyTabs.has('pengurangan');
    const bPen = document.getElementById('badge-pengurangan');
    bPen.textContent = penSaved ? '✓' : String(penPer);
    bPen.classList.toggle('saved', penSaved);

    document.getElementById('sub-j1').textContent = `Total Juri 1: ${j1Pbb + j1Dan} / 950`;
    document.getElementById('sub-j2').textContent = `Total Juri 2: ${j2Pbb + j2Dan} / 950`;
    document.getElementById('sub-j3').textContent = `Total Juri 3: ${j3Pbb + j3DanPbb + j3Var + j3For + j3DanV} / 1450`;
    document.getElementById('sub-j4').textContent = `Total Juri 4: ${j4Pbb + j4DanPbb + j4Var + j4For + j4DanV} / 1450`;
    document.getElementById('sub-pen-peringkat').textContent = `Total Pengurangan: ${penPer}`;
    document.getElementById('kpiTotal').textContent = String(grandTotal);

    const noPad = state.currentNo ? String(state.currentNo).padStart(2, '0') : '-';
    document.getElementById('rekapHeadTitle').textContent = `RINCIAN PEROLEHAN NILAI GRAND FINAL — ${getSchoolName()} (NO. ${noPad})`;
    document.getElementById('rekapHeadTime').textContent = `Waktu Tampil: ${C.formatSeconds(totalSec)}`;

    document.getElementById('rekapSummaryBody').innerHTML = `
      <tr><td class="code">A.</td><td>PBB (J1: ${j1Pbb} | J2: ${j2Pbb} | J3: ${j3Pbb} | J4: ${j4Pbb})</td><td class="max">Max 3420</td><td class="score">${totalPbb}</td></tr>
      <tr><td class="code">B.</td><td>Danpas PBB (J1: ${j1Dan} | J2: ${j2Dan} | J3: ${j3DanPbb} | J4: ${j4DanPbb})</td><td class="max">Max 380</td><td class="score">${totalDanpasPbb}</td></tr>
      <tr><td class="code">C.</td><td>Variasi (J3: ${j3Var} | J4: ${j4Var})</td><td class="max">Max 400</td><td class="score">${totalVar}</td></tr>
      <tr><td class="code">D.</td><td>Formasi (J3: ${j3For} | J4: ${j4For})</td><td class="max">Max 500</td><td class="score">${totalFor}</td></tr>
      <tr><td class="code">E.</td><td>Danpas Vafor (J3: ${j3DanV} | J4: ${j4DanV})</td><td class="max">Max 100</td><td class="score">${totalDanV}</td></tr>
      <tr><td class="code">G.</td><td>Pengurangan Peringkat (termasuk overtime ${timePen})</td><td class="max">Min Poin</td><td class="score neg">${penPer}</td></tr>
    `;

    document.getElementById('rekapStatusGrid').innerHTML = ALL_FORM_KEYS.map(k => {
      const ok = Boolean(state.lockedTabs[k]) && !state.dirtyTabs.has(k);
      const dirty = state.dirtyTabs.has(k);
      const miss = SCORE_TABS.includes(k) ? getMissingRows(k).length : 0;
      const desc = ok ? 'Tersimpan ✓' : (miss > 0 ? `Kurang ${miss} baris` : (dirty ? 'Siap disimpan' : 'Draft'));
      return `<button type="button" class="rk-st-tile ${ok ? 'ok' : (dirty || miss > 0 ? 'dirty' : '')}" data-jump-tab="${k}"><strong>${TAB_META[k].short}</strong><span>${desc}</span></button>`;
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

  function flagAndFocusMissing(tabKey, list) {
    state.missingKeys[tabKey] = new Set(list.map(m => `${m.aspek}:${m.idx}`));
    const curCol = state.cursorByTab[tabKey] ? state.cursorByTab[tabKey].colIdx : getDefaultColIdx(tabKey);
    state.cursorByTab[tabKey] = { rowPos: list[0].rowPos, colIdx: curCol };
    renderScoreTab(tabKey);
    applyCursorDOM(tabKey, true);
  }

  function validateTabComplete(tabKey) {
    if (!SCORE_TABS.includes(tabKey)) return true;
    const missing = getMissingRows(tabKey);
    if (!missing.length) { state.missingKeys[tabKey] = new Set(); return true; }
    flagAndFocusMissing(tabKey, missing);
    C.showToast(`Belum bisa disimpan! ${TAB_META[tabKey].short} masih ada ${missing.length} baris kosong.`, true);
    return false;
  }

  function applySnapshot(res) {
    const s = clone(res.scores || createEmptyScores());
    const p = clone(res.penalties || createEmptyPenalties());
    state.currentNo = Number(res.noUrut);
    state.waktuPbb = res.waktu1 || '0:00';
    state.waktuVafor = res.waktu2 || '0:00';
    state.scores = clone(s);
    state.savedScores = clone(s);
    state.penalties = clone(p);
    state.savedPenalties = clone(p);

    const locked = {};
    SCORE_TABS.forEach(k => {
      locked[k] = TAB_META[k].sections.some(sec => s[k] && countArr(s[k][sec.key]) > 0);
    });
    locked.pengurangan = C.PENALTY.PERINGKAT.some(it => !it.auto && (Number(p.PERINGKAT[it.id]) || 0) !== 0);

    state.lockedTabs = locked;
    state.savedFlags = Object.assign({}, locked);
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
      scores: clone(state.savedScores),
      penalties: clone(state.savedPenalties)
    });
  }

  async function loadParticipants() {
    C.setLoading(true, 'Memuat daftar finalis...');
    try {
      const res = await C.apiCall({ action: 'getParticipants', tingkat: state.tingkat });
      state.participants = res.participants || [];
      const sel = document.getElementById('selectPeserta');
      if (!state.participants.length) {
        sel.innerHTML = '<option value="">(Tidak ada finalis)</option>';
        state.currentNo = null; renderHero(); return;
      }
      sel.innerHTML = state.participants.map(p => `<option value="${p.no}">No. Urut ${String(p.no).padStart(2, '0')} - ${C.esc(p.nama)}</option>`).join('');
      state.currentNo = state.participants[0].no;
      sel.value = String(state.currentNo);
      await loadParticipant(state.currentNo, false);
    } catch (e) { C.showToast(e.message, true); }
    finally { C.setLoading(false); }
  }

  async function loadParticipant(noUrut, force = false) {
    const key = cacheKey(state.tingkat, noUrut);
    if (!force && state.cache.has(key)) { applySnapshot(state.cache.get(key)); return; }
    C.setLoading(true, `Mengambil nilai No. Urut ${noUrut}...`);
    try {
      const res = await C.apiCall({ action: 'getParticipantData', tingkat: state.tingkat, noUrut });
      state.cache.set(key, res);
      applySnapshot(res);
    } catch (e) { C.showToast(e.message, true); }
    finally { C.setLoading(false); }
  }

  async function handleSaveTime() {
    if (!state.currentNo) return;
    const c1 = C.normalizeTime(document.getElementById('inputTimerPbb').value);
    const c2 = C.normalizeTime(document.getElementById('inputTimerVafor').value);
    if (!c1.ok) return C.showToast('Timer PBB: ' + c1.error, true);
    if (!c2.ok) return C.showToast('Timer Vafor: ' + c2.error, true);
    state.waktuPbb = c1.value; state.waktuVafor = c2.value;
    document.getElementById('inputTimerPbb').value = c1.value;
    document.getElementById('inputTimerVafor').value = c2.value;
    C.setLoading(true, 'Menyimpan waktu tampil...');
    try {
      await C.apiCall({ action: 'saveTimer', tingkat: state.tingkat, noUrut: state.currentNo, waktu1: c1.value, waktu2: c2.value, operator: session.user, sekolah: getSchoolName() });
      syncCurrentToCache(); updateTimerUI();
      C.showToast(`Waktu tampil tersimpan (${C.formatSeconds(computeOvertime().totalSec)}).`);
    } catch (e) { C.showToast(e.message, true); }
    finally { C.setLoading(false); }
  }

  async function handleSaveTab(tabKey) {
    if (!state.currentNo || !validateTabComplete(tabKey)) return;
    C.setLoading(true, `Menyimpan ${TAB_META[tabKey].short}...`);
    try {
      const data = tabKey === 'pengurangan' ? state.penalties : state.scores[tabKey];
      await C.apiCall({ action: 'saveTab', tingkat: state.tingkat, noUrut: state.currentNo, tabKey, data });
      state.lockedTabs[tabKey] = true; state.savedFlags[tabKey] = true;
      if (tabKey === 'pengurangan') state.savedPenalties = clone(state.penalties);
      else state.savedScores[tabKey] = clone(state.scores[tabKey]);
      state.dirtyTabs.delete(tabKey); state.missingKeys[tabKey] = new Set(); setKeyBuf('');
      if (tabKey === 'pengurangan') renderPenalties(); else renderScoreTab(tabKey);
      recalcAndRenderSummary(); syncCurrentToCache();
      C.showToast(`Nilai ${TAB_META[tabKey].short} berhasil disimpan.`);
    } catch (e) { C.showToast(e.message, true); }
    finally { C.setLoading(false); }
  }

  function handleTanpaVafor(tabKey) {
    if (!state.currentNo) return;
    if (!confirm(`Isi 0 pada bagian Variasi, Formasi & Danpas Vafor untuk ${TAB_META[tabKey].short} (PBB & Danpas PBB tetap utuh)?`)) return;
    ['VARIASI', 'FORMASI', 'DANPAS_VAFOR'].forEach(sec => {
      state.scores[tabKey][sec] = state.scores[tabKey][sec].map(() => 0);
      if (state.missingKeys[tabKey]) state.scores[tabKey][sec].forEach((_, i) => state.missingKeys[tabKey].delete(`${sec}:${i}`));
    });
    state.dirtyTabs.add(tabKey);
    renderScoreTab(tabKey);
    recalcAndRenderSummary();
  }

  async function handleSaveAll() {
    if (!state.currentNo) return;
    for (const k of SCORE_TABS) {
      const miss = getMissingRows(k);
      if (miss.length > 0) {
        switchTab(k); flagAndFocusMissing(k, miss);
        return C.showToast(`Belum lengkap! ${TAB_META[k].short} masih ada ${miss.length} baris kosong.`, true);
      }
    }
    const c1 = C.normalizeTime(document.getElementById('inputTimerPbb').value);
    const c2 = C.normalizeTime(document.getElementById('inputTimerVafor').value);
    if (!c1.ok || !c2.ok) return C.showToast('Format timer belum valid.', true);
    if (!confirm(`Simpan seluruh 5 form nilai Grand Final untuk No. Urut ${state.currentNo} - ${getSchoolName()}?`)) return;
    C.setLoading(true, 'Menyimpan seluruh 5 form...');
    try {
      await C.apiCall({ action: 'saveAllScores', tingkat: state.tingkat, noUrut: state.currentNo, payload: { waktu1: c1.value, waktu2: c2.value, operator: session.user, scores: state.scores, penalties: state.penalties } });
      state.savedScores = clone(state.scores); state.savedPenalties = clone(state.penalties);
      state.dirtyTabs.clear(); state.missingKeys = {}; setKeyBuf('');
      ALL_FORM_KEYS.forEach(k => { state.lockedTabs[k] = true; state.savedFlags[k] = true; });
      renderAllTabs(); syncCurrentToCache();
      C.showToast(`Seluruh 5 form nilai Grand Final No. Urut ${state.currentNo} tersimpan.`);
    } catch (e) { C.showToast(e.message, true); }
    finally { C.setLoading(false); }
  }

  async function handleExportPdf() {
    if (!state.currentNo) return;
    if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Cetak PDF dari data tersimpan terakhir?')) return;
    C.setLoading(true, 'Menyiapkan PDF F4...');
    try {
      const res = await C.apiCall({ action: 'exportPdf', tingkat: state.tingkat, noUrut: state.currentNo });
      const bytes = atob(res.base64); const arr = new Uint8Array(bytes.length);
      for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
      const blob = new Blob([arr], { type: res.mimeType || 'application/pdf' });
      const url = URL.createObjectURL(blob); const a = document.createElement('a');
      a.href = url; a.download = res.filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      C.showToast('PDF diunduh: ' + a.download);
    } catch (e) { C.showToast(e.message, true); }
    finally { C.setLoading(false); }
  }

  function handleResetTab(tabKey) {
    if (state.lockedTabs[tabKey]) return;
    const hasSaved = Boolean(state.savedFlags[tabKey]);
    if (tabKey === 'pengurangan') {
      if (!state.dirtyTabs.has('pengurangan')) return;
      if (!confirm('Reset perubahan pengurangan yang belum disimpan?')) return;
      state.penalties = hasSaved ? clone(state.savedPenalties) : createEmptyPenalties();
      state.dirtyTabs.delete('pengurangan');
      if (hasSaved) state.lockedTabs.pengurangan = true;
      renderPenalties(); recalcAndRenderSummary(); return;
    }
    if (!confirm(`Reset nilai ${TAB_META[tabKey].short} yang belum disimpan?`)) return;
    if (hasSaved) { state.scores[tabKey] = clone(state.savedScores[tabKey]); state.lockedTabs[tabKey] = true; }
    else { TAB_META[tabKey].sections.forEach(s => { state.scores[tabKey][s.key] = state.scores[tabKey][s.key].map(() => null); }); }
    state.dirtyTabs.delete(tabKey); state.missingKeys[tabKey] = new Set(); setKeyBuf('');
    renderScoreTab(tabKey); recalcAndRenderSummary();
  }

  function switchTab(tabKey) {
    state.activeTab = tabKey; setKeyBuf('');
    document.querySelectorAll('.rk-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabKey));
    document.querySelectorAll('.rk-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${tabKey}`));
    if (SCORE_TABS.includes(tabKey) && !state.lockedTabs[tabKey]) applyCursorDOM(tabKey, false);
    requestAnimationFrame(syncStickyHeight);
  }

  function setScoreValue(tabKey, aspek, idx, val, toggleOff) {
    if (state.lockedTabs[tabKey]) return;
    const cur = state.scores[tabKey][aspek][idx];
    const next = toggleOff && cur === val ? null : val;
    state.scores[tabKey][aspek][idx] = next;
    if (next != null && state.missingKeys[tabKey]) state.missingKeys[tabKey].delete(`${aspek}:${idx}`);
    state.dirtyTabs.add(tabKey);
    updateSingleRowDOM(tabKey, aspek, idx, next);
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

  document.addEventListener('DOMContentLoaded', () => {
    renderHero(); syncStickyHeight(); loadParticipants();
    window.addEventListener('resize', syncStickyHeight);

    document.getElementById('btnLogout').addEventListener('click', () => {
      if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Yakin keluar?')) return;
      C.logout();
    });
    document.querySelectorAll('#tingkatSwitch .rk-seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tingkat === state.tingkat) return;
        if (state.dirtyTabs.size > 0 && !confirm('Perubahan belum disimpan akan hilang. Ganti tingkatan?')) return;
        state.tingkat = btn.dataset.tingkat; loadParticipants();
      });
    });
    document.getElementById('selectPeserta').addEventListener('change', (e) => {
      const nextNo = parseInt(e.target.value, 10); if (!nextNo) return;
      if (state.dirtyTabs.size > 0 && !confirm('Ada perubahan belum disimpan. Ganti finalis?')) { e.target.value = String(state.currentNo); return; }
      state.currentNo = nextNo; loadParticipant(nextNo, false);
    });
    document.getElementById('btnPrevPeserta').addEventListener('click', () => stepParticipant(-1));
    document.getElementById('btnNextPeserta').addEventListener('click', () => stepParticipant(1));
    document.getElementById('btnReloadPeserta').addEventListener('click', () => { if (state.currentNo) loadParticipant(state.currentNo, true); });
    document.getElementById('inputTimerPbb').addEventListener('input', (e) => { state.waktuPbb = e.target.value; updateTimerUI(); });
    document.getElementById('inputTimerVafor').addEventListener('input', (e) => { state.waktuVafor = e.target.value; updateTimerUI(); });
    document.getElementById('btnSaveTime').addEventListener('click', handleSaveTime);
    document.getElementById('btnPrintPdfRekap').addEventListener('click', handleExportPdf);
    document.getElementById('btnSaveAllRekap').addEventListener('click', handleSaveAll);
    document.querySelectorAll('.rk-tab-btn').forEach(btn => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
    ALL_FORM_KEYS.forEach(k => {
      const b = document.getElementById(`btnSave-${k}`);
      if (b) b.addEventListener('click', () => handleSaveTab(k));
    });
    document.getElementById('btnTanpaVafor-j3').addEventListener('click', () => handleTanpaVafor('j3'));
    document.getElementById('btnTanpaVafor-j4').addEventListener('click', () => handleTanpaVafor('j4'));

    document.addEventListener('click', (e) => {
      const jump = e.target.closest('[data-jump-tab]'); if (jump) return switchTab(jump.dataset.jumpTab);
      const ulk = e.target.closest('[data-unlock]');
      if (ulk) {
        const k = ulk.dataset.unlock; state.lockedTabs[k] = false; setKeyBuf('');
        if (k === 'pengurangan') renderPenalties(); else renderScoreTab(k);
        recalcAndRenderSummary(); return;
      }
      const rst = e.target.closest('[data-reset]'); if (rst) return handleResetTab(rst.dataset.reset);
      const cap = e.target.closest('.rk-cap');
      if (cap) {
        const tab = cap.dataset.tab; if (state.lockedTabs[tab]) return;
        setKeyBuf('');
        state.cursorByTab[tab] = { rowPos: Number(cap.dataset.rowPos), colIdx: Number(cap.dataset.colIdx) };
        setScoreValue(tab, cap.dataset.aspek, Number(cap.dataset.idx), Number(cap.dataset.val), true);
        applyCursorDOM(tab, false); cap.blur(); return;
      }
      const pre = e.target.closest('.rk-preset');
      if (pre && !state.lockedTabs.pengurangan) {
        const { id, rate, qty } = pre.dataset;
        state.penalties.PERINGKAT[id] = Number(qty) * Number(rate);
        state.dirtyTabs.add('pengurangan'); renderPenalties(); recalcAndRenderSummary();
      }
    });

    document.addEventListener('input', (e) => {
      const inp = e.target.closest('.rk-pen-qty');
      if (!inp || state.lockedTabs.pengurangan) return;
      const { id, rate } = inp.dataset;
      const total = Math.max(0, parseInt(inp.value, 10) || 0) * Number(rate);
      state.penalties.PERINGKAT[id] = total; state.dirtyTabs.add('pengurangan');
      const box = document.getElementById(`pen-total-${id}`);
      const row = document.getElementById(`pen-row-${id}`);
      if (box) box.textContent = String(total);
      if (row) row.classList.toggle('active-pen', total < 0);
      recalcAndRenderSummary();
    });

    document.addEventListener('keydown', (e) => {
      const active = document.activeElement; const tag = active ? active.tagName : '';
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (ALL_FORM_KEYS.includes(state.activeTab) && !state.lockedTabs[state.activeTab]) handleSaveTab(state.activeTab);
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const tabKey = state.activeTab;
      if (!SCORE_TABS.includes(tabKey) || state.lockedTabs[tabKey]) return;
      const rows = getTabRows(tabKey); if (!rows.length) return;
      const cur = ensureCursor(tabKey); const curRow = rows[cur.rowPos];

      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault(); setKeyBuf('');
        cur.colIdx = Math.max(0, Math.min(curRow.navOpts.length - 1, cur.colIdx + (e.key === 'ArrowRight' ? 1 : -1)));
        applyCursorDOM(tabKey, true); return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); setKeyBuf('');
        const nextPos = Math.max(0, Math.min(rows.length - 1, cur.rowPos + (e.key === 'ArrowDown' ? 1 : -1)));
        cur.rowPos = nextPos; cur.colIdx = Math.min(cur.colIdx, rows[nextPos].navOpts.length - 1);
        applyCursorDOM(tabKey, true); return;
      }
      if (e.key === 'Escape') return setKeyBuf('');
      if (e.key === 'Backspace' && state.keyBuf) { e.preventDefault(); return setKeyBuf(state.keyBuf.slice(0, -1)); }
      if (e.key >= '0' && e.key <= '9') return setKeyBuf((state.keyBuf + e.key).slice(-2));
      if ((e.key === 'Enter' || e.key === ' ') && tag === 'BUTTON' && !active.classList.contains('rk-cap')) return;
      if (e.key === ' ') {
        e.preventDefault(); setKeyBuf('');
        setScoreValue(tabKey, curRow.aspek, curRow.idx, curRow.navOpts[cur.colIdx], false);
        applyCursorDOM(tabKey, false); return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        let chosen;
        if (state.keyBuf) {
          const typed = Number(state.keyBuf); setKeyBuf('');
          const match = curRow.navOpts.indexOf(typed);
          if (match === -1) return C.showToast(`Angka ${typed} tidak valid (${curRow.navOpts.join(', ')})`, true);
          chosen = typed; cur.colIdx = match;
        } else { chosen = curRow.navOpts[cur.colIdx]; }
        setScoreValue(tabKey, curRow.aspek, curRow.idx, chosen, false);
        if (cur.rowPos < rows.length - 1) {
          cur.rowPos += 1; cur.colIdx = Math.min(cur.colIdx, rows[cur.rowPos].navOpts.length - 1);
          applyCursorDOM(tabKey, true);
        } else if (!getMissingRows(tabKey).length) {
          C.showToast(`Semua baris ${TAB_META[tabKey].short} terisi! Tekan Simpan atau Ctrl+S.`);
        }
      }
    });
  });
})();
