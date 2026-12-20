window.APP_CONFIG = {
  // Ganti dengan URL Web App hasil deploy Code-GrandFinal.gs
  API_URL: 'PASTE_WEB_APP_URL_GRANDFINAL_DISINI',

  MAX_TIME_SECONDS: 9 * 60, // 9:00
  OVERTIME_RATE: -10,       // -10 poin / detik

  RUBRIC: {
    PBB: [
      { no: 1,  name: 'Lari Maju', max: 39, options: [15, 18, 21, 24, 27, 30, 33, 36, 39] },
      { no: 2,  name: 'Hadap Serong Kanan Lari Maju', max: 47, options: [7, 12, 17, 22, 27, 32, 37, 42, 47] },
      { no: 3,  name: 'Hadap Serong Kiri Henti', max: 43, options: [11, 15, 19, 23, 27, 31, 35, 39, 43] },
      { no: 4,  name: '3 Langkah ke Kiri', max: 36, options: [12, 15, 18, 21, 24, 27, 30, 33, 36] },
      { no: 5,  name: 'Balik Kanan', max: 28, options: [12, 14, 16, 18, 20, 22, 24, 26, 28] },
      { no: 6,  name: 'Langkah Biasa', max: 36, options: [12, 15, 18, 21, 24, 27, 30, 33, 36] },
      { no: 7,  name: 'Parade Periksa Kerapian', max: 54, options: [14, 19, 24, 29, 34, 39, 44, 49, 54] },
      { no: 8,  name: 'Haluan Kiri', max: 60, options: [20, 25, 30, 35, 40, 45, 50, 55, 60] },
      { no: 9,  name: '4 Langkah ke Kanan', max: 37, options: [13, 16, 19, 22, 25, 28, 31, 34, 37] },
      { no: 10, name: '½ Lengan Lencang Kanan', max: 36, options: [12, 15, 18, 21, 24, 27, 30, 33, 36] },
      { no: 11, name: 'Hadap Kiri', max: 26, options: [10, 12, 14, 16, 18, 20, 22, 24, 26] },
      { no: 12, name: 'Lencang Depan', max: 33, options: [9, 12, 15, 18, 21, 24, 27, 30, 33] },
      { no: 13, name: 'Langkah Tegap', max: 35, options: [11, 14, 17, 20, 23, 26, 29, 32, 35] },
      { no: 14, name: 'Ganti Langkah', max: 43, options: [11, 15, 19, 23, 27, 31, 35, 39, 43] },
      { no: 15, name: 'Hormat Kanan', max: 47, options: [15, 19, 23, 27, 31, 35, 39, 43, 47] },
      { no: 16, name: '2x Belok Kiri (Langkah Biasa)', max: 49, options: [17, 21, 25, 29, 33, 37, 41, 45, 49] },
      { no: 17, name: 'Hadap Kiri Maju', max: 33, options: [9, 12, 15, 18, 21, 24, 27, 30, 33] },
      { no: 18, name: 'Bubar', max: 62, options: [22, 27, 32, 37, 42, 47, 52, 57, 62] },
      { no: 19, name: 'Kumpul (Bersaf)', max: 65, options: [25, 30, 35, 40, 45, 50, 55, 60, 65] },
      { no: 20, name: 'Hitung', max: 22, options: [6, 8, 10, 12, 14, 16, 18, 20, 22] },
      { no: 21, name: 'Istirahat di Tempat', max: 24, options: [8, 10, 12, 14, 16, 18, 20, 22, 24] }
    ],
    DANPAS_PBB: [
      { no: 1, name: 'Sikap', max: 14, options: [6, 7, 8, 9, 10, 11, 12, 13, 14] },
      { no: 2, name: 'Artikulasi', max: 17, options: [9, 10, 11, 12, 13, 14, 15, 16, 17] },
      { no: 3, name: 'Kelantangan Suara', max: 12, options: [4, 5, 6, 7, 8, 9, 10, 11, 12] },
      { no: 4, name: 'Intonasi aba-aba', max: 16, options: [8, 9, 10, 11, 12, 13, 14, 15, 16] },
      { no: 5, name: 'Penguasaan materi', max: 19, options: [11, 12, 13, 14, 15, 16, 17, 18, 19] },
      { no: 6, name: 'Penguasaan lapangan', max: 17, options: [9, 10, 11, 12, 13, 14, 15, 16, 17] }
    ],
    VARIASI: [
      { no: 1,  name: 'Opening', max: 26, options: [14, 16, 18, 20, 22, 24, 26] },
      { no: 2,  name: 'Dinamika gerakan', max: 28, options: [16, 18, 20, 22, 24, 26, 28] },
      { no: 3,  name: 'Ragam gerakan', max: 22, options: [16, 17, 18, 19, 20, 21, 22] },
      { no: 4,  name: 'Volume / eksplorasi lapangan', max: 22, options: [16, 17, 18, 19, 20, 21, 22] },
      { no: 5,  name: 'Unsur PBB', max: 30, options: [18, 20, 22, 24, 26, 28, 30] },
      { no: 6,  name: 'Kerapihan barisan', max: 14, options: [8, 9, 10, 11, 12, 13, 14] },
      { no: 7,  name: 'Kekompakan dan detail gerakan', max: 14, options: [8, 9, 10, 11, 12, 13, 14] },
      { no: 8,  name: 'Estetika dan kesesuaian gerakan', max: 16, options: [10, 11, 12, 13, 14, 15, 16] },
      { no: 9,  name: 'Kreativitas (tema, konsep gerakan, dan alur cerita)', max: 18, options: [12, 13, 14, 15, 16, 17, 18] },
      { no: 10, name: 'Ekspresi (pembawaan dan penjiwaan)', max: 10, options: [4, 5, 6, 7, 8, 9, 10] }
    ],
    FORMASI: [
      { no: 1,  name: 'Dinamika struktur (buka formasi)', max: 26, options: [14, 16, 18, 20, 22, 24, 26] },
      { no: 2,  name: 'Ragam gerakan (buka formasi)', max: 20, options: [14, 15, 16, 17, 18, 19, 20] },
      { no: 3,  name: 'Bentuk akhir formasi', max: 24, options: [12, 14, 16, 18, 20, 22, 24] },
      { no: 4,  name: 'Pesan yang disampaikan', max: 10, options: [4, 5, 6, 7, 8, 9, 10] },
      { no: 5,  name: 'Dinamika struktur (tutup formasi)', max: 26, options: [14, 16, 18, 20, 22, 24, 26] },
      { no: 6,  name: 'Ragam gerakan (tutup formasi)', max: 20, options: [14, 15, 16, 17, 18, 19, 20] },
      { no: 7,  name: 'Unsur PBB', max: 28, options: [16, 18, 20, 22, 24, 26, 28] },
      { no: 8,  name: 'Kerapihan barisan', max: 14, options: [8, 9, 10, 11, 12, 13, 14] },
      { no: 9,  name: 'Kekompakan & detail gerakan', max: 14, options: [8, 9, 10, 11, 12, 13, 14] },
      { no: 10, name: 'Estetika dan kesesuaian gerakan', max: 16, options: [10, 11, 12, 13, 14, 15, 16] },
      { no: 11, name: 'Kreativitas (tema, konsep gerakan, dan alur cerita)', max: 18, options: [12, 13, 14, 15, 16, 17, 18] },
      { no: 12, name: 'Ekspresi (pembawaan dan penjiwaan)', max: 10, options: [4, 5, 6, 7, 8, 9, 10] },
      { no: 13, name: 'Ending celebration', max: 24, options: [12, 14, 16, 18, 20, 22, 24] }
    ],
    DANPAS_VAFOR: [
      { no: 1, name: 'Kesesuaian Aba-Aba Variasi', max: 8, options: [2, 3, 4, 5, 6, 7, 8] },
      { no: 2, name: 'Kesesuaian Aba-Aba Formasi (Buka Formasi)', max: 8, options: [2, 3, 4, 5, 6, 7, 8] },
      { no: 3, name: 'Kesesuaian Aba-Aba Formasi (Tutup Formasi)', max: 8, options: [2, 3, 4, 5, 6, 7, 8] },
      { no: 4, name: 'Intonasi dan Artikulasi', max: 13, options: [7, 8, 9, 10, 11, 12, 13] },
      { no: 5, name: 'Pembawaan dan Penjiwaan', max: 13, options: [7, 8, 9, 10, 11, 12, 13] }
    ]
  },

  PENALTY: {
    PERINGKAT: [
      { id: 'p1', no: 1, name: 'Pasukan tidak lengkap', unit: '-100 /org', rate: -100, presets: [0, 1, 2, 3] },
      { id: 'p2', no: 2, name: 'Terlambat masuk DP setelah dipanggil 3 kali', unit: '-15 /mnt', rate: -15, presets: [0, 1, 2, 3] },
      { id: 'p3', no: 3, name: 'Melebihi batas waktu tampil', unit: '-10 /dtk', rate: -10, auto: true },
      { id: 'p4', no: 4, name: 'Pingsan saat penampilan', unit: '-100 /org', rate: -100, presets: [0, 1, 2] },
      { id: 'p5', no: 5, name: 'Menginjak garis saat penampilan', unit: '-10 /org', rate: -10, presets: [0, 1, 2, 3, 5] },
      { id: 'p6', no: 6, name: 'Menyalakan flare dan properti yang berbau mistis', unit: '-150 /item', rate: -150, presets: [0, 1, 2] },
      { id: 'p7', no: 7, name: 'Mengotori lapangan', unit: '-5 /item', rate: -5, presets: [0, 1, 2, 3, 5] }
    ]
  },

  esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  parseSeconds(str) {
    const clean = String(str || '0:00').trim().replace('.', ':');
    const parts = clean.split(':');
    if (parts.length !== 2) return 0;
    return (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
  },

  formatSeconds(sec) {
    const total = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  },

  normalizeTime(raw) {
    const s = String(raw || '').trim().replace('.', ':');
    if (!s) return { ok: true, value: '0:00' };
    const m = s.match(/^(\d{1,2}):(\d{1,2})$/);
    if (!m) return { ok: false, error: 'Gunakan format M:SS (contoh 4:15).' };
    const mm = parseInt(m[1], 10);
    const ss = parseInt(m[2], 10);
    if (ss >= 60) return { ok: false, error: 'Detik tidak boleh >= 60.' };
    return { ok: true, value: `${mm}:${String(ss).padStart(2, '0')}` };
  },

  async apiCall(payload) {
    const res = await fetch(this.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch (_) {
      throw new Error('Respons server tidak valid: ' + text.slice(0, 120));
    }
    if (!json.ok) throw new Error(json.error || 'Terjadi kesalahan pada server.');
    return json;
  },

  getSession() {
    try {
      const raw = localStorage.getItem('rk_session') || sessionStorage.getItem('rk_session');
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  requireSession() {
    const s = this.getSession();
    if (!s) {
      window.location.href = 'index.html';
      return null;
    }
    return s;
  },

  logout() {
    localStorage.removeItem('rk_session');
    sessionStorage.removeItem('rk_session');
    window.location.href = 'index.html';
  },

  setLoading(show, text) {
    const el = document.getElementById('loadingOverlay');
    const lbl = document.getElementById('loadingText');
    if (lbl && text) lbl.textContent = text;
    if (el) el.classList.toggle('hidden', !show);
  },

  showToast(msg, isError = false) {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast' + (isError ? ' error' : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.remove(), isError ? 4200 : 2800);
  }
};
