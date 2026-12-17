/**
 * KONFIGURASI BERSAMA, RUBRIK NILAI & HELPER - LPBB SANDHYAKALA 2026
 * Simpan sebagai: config.js (sejajar dengan index.html di GitHub)
 * WAJIB ganti GAS_WEBAPP_URL dengan URL /exec hasil Deploy dari WebApp.gs
 */
window.APP_CONFIG = {
  GAS_WEBAPP_URL: 'https://script.google.com/macros/s/AKfycbwzBFzQ0Bo5Yyl6ht1L20NGb6rWhLY3xeLMnTTok0yzq_bkK6_zK5-qY_DMT5kYw0mRUw/exec',
  SESSION_KEY: 'sandhyakala_2026_session',
  MAX_TIME_SECONDS: 540, // 9:00
  OVERTIME_RATE: -10,    // -10 poin / detik

  JUDGES: {
    j1: { code: 'JURI 1', name: 'Pelda Budi Santoso', label: 'PBB & Danpas • J1', maxTotal: 950 },
    j2: { code: 'JURI 2', name: 'Sertu Ladi',         label: 'PBB & Danpas • J2', maxTotal: 950 },
    j3: { code: 'JURI 3', name: 'Aditya Rendy',       label: 'Vafor & Danpas • J3', maxTotal: 500 },
    j4: { code: 'JURI 4', name: 'Dimas Pratama M',    label: 'Vafor & Danpas • J4', maxTotal: 500 }
  },

  RUBRIC: {
    PBB: [
      { no: 1,  name: 'Lari Maju', max: 39, options: [15,18,21,24,27,30,33,36,39] },
      { no: 2,  name: 'Hadap Serong Kanan Lari Maju', max: 47, options: [7,12,17,22,27,32,37,42,47] },
      { no: 3,  name: 'Hadap Serong Kiri Henti', max: 43, options: [11,15,19,23,27,31,35,39,43] },
      { no: 4,  name: '3 Langkah ke Kiri', max: 36, options: [12,15,18,21,24,27,30,33,36] },
      { no: 5,  name: 'Balik Kanan', max: 28, options: [12,14,16,18,20,22,24,26,28] },
      { no: 6,  name: 'Langkah Biasa', max: 36, options: [12,15,18,21,24,27,30,33,36] },
      { no: 7,  name: 'Parade Periksa Kerapian', max: 54, options: [14,19,24,29,34,39,44,49,54] },
      { no: 8,  name: 'Haluan Kiri', max: 60, options: [20,25,30,35,40,45,50,55,60] },
      { no: 9,  name: '4 Langkah ke Kanan', max: 37, options: [13,16,19,22,25,28,31,34,37] },
      { no: 10, name: '½ Lengan Lencang Kanan', max: 36, options: [12,15,18,21,24,27,30,33,36] },
      { no: 11, name: 'Hadap Kiri', max: 26, options: [10,12,14,16,18,20,22,24,26] },
      { no: 12, name: 'Lencang Depan', max: 33, options: [9,12,15,18,21,24,27,30,33] },
      { no: 13, name: 'Langkah Tegap', max: 35, options: [11,14,17,20,23,26,29,32,35] },
      { no: 14, name: 'Ganti Langkah', max: 43, options: [11,15,19,23,27,31,35,39,43] },
      { no: 15, name: 'Hormat Kanan', max: 47, options: [15,19,23,27,31,35,39,43,47] },
      { no: 16, name: '2x Belok Kiri (Langkah Biasa)', max: 49, options: [17,21,25,29,33,37,41,45,49] },
      { no: 17, name: 'Hadap Kiri Maju', max: 33, options: [9,12,15,18,21,24,27,30,33] },
      { no: 18, name: 'Bubar', max: 62, options: [22,27,32,37,42,47,52,57,62] },
      { no: 19, name: 'Kumpul (Bersaf)', max: 65, options: [25,30,35,40,45,50,55,60,65] },
      { no: 20, name: 'Hitung', max: 22, options: [6,8,10,12,14,16,18,20,22] },
      { no: 21, name: 'Istirahat di Tempat', max: 24, options: [8,10,12,14,16,18,20,22,24] }
    ],
    DANPAS_PBB: [
      { no: 1, name: 'Sikap', max: 14, options: [6,7,8,9,10,11,12,13,14] },
      { no: 2, name: 'Artikulasi', max: 17, options: [9,10,11,12,13,14,15,16,17] },
      { no: 3, name: 'Kelantangan Suara', max: 12, options: [4,5,6,7,8,9,10,11,12] },
      { no: 4, name: 'Intonasi aba-aba', max: 16, options: [8,9,10,11,12,13,14,15,16] },
      { no: 5, name: 'Penguasaan materi', max: 19, options: [11,12,13,14,15,16,17,18,19] },
      { no: 6, name: 'Penguasaan lapangan', max: 17, options: [9,10,11,12,13,14,15,16,17] }
    ],
    VARIASI: [
      { no: 1,  name: 'Opening', max: 26, options: [14,16,18,20,22,24,26] },
      { no: 2,  name: 'Dinamika gerakan', max: 28, options: [16,18,20,22,24,26,28] },
      { no: 3,  name: 'Ragam gerakan', max: 22, options: [16,17,18,19,20,21,22] },
      { no: 4,  name: 'Volume / eksplorasi lapangan', max: 22, options: [16,17,18,19,20,21,22] },
      { no: 5,  name: 'Unsur PBB', max: 30, options: [18,20,22,24,26,28,30] },
      { no: 6,  name: 'Kerapihan barisan', max: 14, options: [8,9,10,11,12,13,14] },
      { no: 7,  name: 'Kekompakan dan detail gerakan', max: 14, options: [8,9,10,11,12,13,14] },
      { no: 8,  name: 'Estetika dan kesesuaian gerakan', max: 16, options: [10,11,12,13,14,15,16] },
      { no: 9,  name: 'Kreativitas (tema, konsep gerakan, dan alur cerita)', max: 18, options: [12,13,14,15,16,17,18] },
      { no: 10, name: 'Ekspresi (pembawaan dan penjiwaan)', max: 10, options: [4,5,6,7,8,9,10] }
    ],
    FORMASI: [
      { no: 1,  name: 'Dinamika struktur (buka formasi)', max: 26, options: [14,16,18,20,22,24,26] },
      { no: 2,  name: 'Ragam gerakan (buka formasi)', max: 20, options: [14,15,16,17,18,19,20] },
      { no: 3,  name: 'Bentuk akhir formasi', max: 24, options: [12,14,16,18,20,22,24] },
      { no: 4,  name: 'Pesan yang disampaikan', max: 10, options: [4,5,6,7,8,9,10] },
      { no: 5,  name: 'Dinamika struktur (tutup formasi)', max: 26, options: [14,16,18,20,22,24,26] },
      { no: 6,  name: 'Ragam gerakan (tutup formasi)', max: 20, options: [14,15,16,17,18,19,20] },
      { no: 7,  name: 'Unsur PBB', max: 28, options: [16,18,20,22,24,26,28] },
      { no: 8,  name: 'Kerapihan barisan', max: 14, options: [8,9,10,11,12,13,14] },
      { no: 9,  name: 'Kekompakan & detail gerakan', max: 14, options: [8,9,10,11,12,13,14] },
      { no: 10, name: 'Estetika dan kesesuaian gerakan', max: 16, options: [10,11,12,13,14,15,16] },
      { no: 11, name: 'Kreativitas (tema, konsep gerakan, dan alur cerita)', max: 18, options: [12,13,14,15,16,17,18] },
      { no: 12, name: 'Ekspresi (pembawaan dan penjiwaan)', max: 10, options: [4,5,6,7,8,9,10] },
      { no: 13, name: 'Ending celebration', max: 24, options: [12,14,16,18,20,22,24] }
    ],
    DANPAS_VAFOR: [
      { no: 1, name: 'Kesesuaian Aba-Aba Variasi', max: 8, options: [2,3,4,5,6,7,8] },
      { no: 2, name: 'Kesesuaian Aba-Aba Formasi (Buka Formasi)', max: 8, options: [2,3,4,5,6,7,8] },
      { no: 3, name: 'Kesesuaian Aba-Aba Formasi (Tutup Formasi)', max: 8, options: [2,3,4,5,6,7,8] },
      { no: 4, name: 'Intonasi dan Artikulasi', max: 13, options: [7,8,9,10,11,12,13] },
      { no: 5, name: 'Pembawaan dan Penjiwaan', max: 13, options: [7,8,9,10,11,12,13] }
    ],
    KOSTUM: [
      { no: 1, name: 'Desain dan Keserasian Warna Kostum', max: 10, options: [6,7,8,9,10] },
      { no: 2, name: 'Body Fitting', max: 10, options: [6,7,8,9,10] },
      { no: 3, name: 'Kerapian Kostum', max: 10, options: [6,7,8,9,10] },
      { no: 4, name: 'Keselarasan Penutup Kepala', max: 10, options: [6,7,8,9,10] },
      { no: 5, name: 'Kesopanan Kostum', max: 10, options: [6,7,8,9,10] }
    ],
    MAKEUP: [
      { no: 1, name: 'Kesesuaian Make Up Dengan Gender', max: 10, options: [6,7,8,9,10] },
      { no: 2, name: 'Kerapihan Make Up', max: 10, options: [6,7,8,9,10] },
      { no: 3, name: 'Keselarasan Make Up Dengan Kostum', max: 10, options: [6,7,8,9,10] },
      { no: 4, name: 'Ketahanan Make Up', max: 10, options: [6,7,8,9,10] },
      { no: 5, name: 'Total Look Keseluruhan', max: 10, options: [6,7,8,9,10] }
    ]
  },

  PENALTY: {
    PERINGKAT: [
      { id: 'p1', no: 1, name: 'Pasukan tidak lengkap', rate: -100, unit: '-100 /org', auto: false, checker: true, presets: [0,1,2,3] },
      { id: 'p2', no: 2, name: 'Terlambat masuk DP setelah dipanggil 3 kali', rate: -15, unit: '-15 /mnt', auto: false, checker: true, presets: [0,1,2,3,5] },
      { id: 'p3', no: 3, name: 'Melebihi batas waktu tampil', rate: -10, unit: '-10 /dtk', auto: true, checker: false, presets: [] },
      { id: 'p4', no: 4, name: 'Pingsan saat penampilan', rate: -100, unit: '-100 /org', auto: false, checker: true, presets: [0,1,2] },
      { id: 'p5', no: 5, name: 'Menginjak garis saat penampilan', rate: -10, unit: '-10 /org', auto: false, checker: true, presets: [0,1,2,3,5] },
      { id: 'p6', no: 6, name: 'Menyalakan flare dan properti mistis', rate: -150, unit: '-150 /item', auto: false, checker: true, presets: [0,1,2] },
      { id: 'p7', no: 7, name: 'Mengotori lapangan', rate: -5, unit: '-5 /item', auto: false, checker: true, presets: [0,1,2,3] }
    ],
    UMUM: [
      { id: 'u1', no: 1, name: 'Terlambat registrasi', rate: -30, unit: '-30 /mnt', auto: false, presets: [0,1,2,5] },
      { id: 'u2', no: 2, name: 'Berkas administrasi tidak lengkap', rate: -50, unit: '-50', auto: false, presets: [0,1] },
      { id: 'u3', no: 3, name: 'Tidak membawa trashbag', rate: -10, unit: '-10 /item', auto: false, presets: [0,1,2] },
      { id: 'u4', no: 4, name: 'Tidak mengikuti apel', rate: -50, unit: '-50', auto: false, presets: [0,1] },
      { id: 'u5', no: 5, name: 'Merusak fasilitas sekolah', rate: -500, unit: '-500', auto: false, presets: [0,1] },
      { id: 'u6', no: 6, name: 'Tidak menjaga kebersihan basecamp', rate: -500, unit: '-500', auto: false, presets: [0,1] },
      { id: 'u7', no: 7, name: 'Telat/tidak mengumpulkan foto pleton', rate: -100, unit: '-100', auto: false, presets: [0,1] },
      { id: 'u8', no: 8, name: 'Tidak melaksanakan varfor', rate: -100, unit: '-100', auto: false, presets: [0,1] }
    ]
  },

  async apiCall(payload) {
    if (!this.GAS_WEBAPP_URL || this.GAS_WEBAPP_URL.includes('GANTI_DENGAN_DEPLOYMENT_ID_ANDA')) {
      throw new Error('GAS_WEBAPP_URL di config.js belum diisi dengan URL /exec Web App.');
    }
    const res = await fetch(this.GAS_WEBAPP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Koneksi HTTP gagal (' + res.status + ')');
    const data = await res.json();
    if (data.status !== 'success') throw new Error(data.message || 'Permintaan gagal.');
    return data;
  },

  parseSeconds(str) {
    const clean = String(str || '').trim().replace('.', ':');
    const m = clean.match(/^(\d+):(\d{1,2})$/);
    if (!m) return 0;
    return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
  },

  formatSeconds(total) {
    const s = Math.max(0, Math.floor(total || 0));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  },

  normalizeTime(raw) {
    const clean = String(raw || '').trim().replace('.', ':');
    if (!clean) return { ok: true, value: '0:00' };
    const m = clean.match(/^(\d+):(\d{1,2})$/);
    if (!m) return { ok: false, error: 'Gunakan format m:ss (contoh: 4:35)' };
    const mins = parseInt(m[1], 10);
    const secs = parseInt(m[2], 10);
    if (secs >= 60) return { ok: false, error: 'Detik harus kurang dari 60 (contoh 9:60 tidak valid).' };
    return { ok: true, value: mins + ':' + String(secs).padStart(2, '0') };
  },

  getSession() {
    try {
      const raw = localStorage.getItem(this.SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  requireSession(allowedRoutes) {
    const s = this.getSession();
    if (!s || (allowedRoutes && !allowedRoutes.includes(s.route))) {
      window.location.replace('index.html');
      return null;
    }
    return s;
  },

  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    window.location.replace('index.html');
  },

  setLoading(show, text = 'Memuat...') {
    const el = document.getElementById('loadingOverlay');
    const txt = document.getElementById('loadingText');
    if (txt) txt.textContent = text;
    if (el) el.classList.toggle('hidden', !show);
  },

  showToast(msg, isError = false) {
    const box = document.getElementById('toastContainer');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast' + (isError ? ' error' : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  },

  esc(str) {
    return String(str || '').replace(/[&<>"']/g, c => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }
};
