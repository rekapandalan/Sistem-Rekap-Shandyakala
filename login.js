(function () {
  const C = window.APP_CONFIG;

  // Jika sesi masih tersimpan, langsung arahkan sesuai role
  const existing = C.getSession();
  if (existing && existing.route) {
    window.location.replace(existing.route);
    return;
  }

  async function loadUsers() {
    const sel = document.getElementById('selectUser');
    const err = document.getElementById('loginError');
    err.classList.add('hidden');
    sel.innerHTML = '<option value="">Memuat daftar akun...</option>';

    try {
      const res = await C.apiCall({ action: 'getLoginUsers' });
      const users = res.users || [];
      if (users.length === 0) {
        sel.innerHTML = '<option value="">(Sheet SISTEM kosong)</option>';
        return;
      }
      sel.innerHTML =
        '<option value="">-- Pilih Akun Operator --</option>' +
        users.map(u => {
          const suffix = u.role && u.role !== u.user ? ` (${C.esc(u.role)})` : '';
          return `<option value="${C.esc(u.user)}">${C.esc(u.user)}${suffix}</option>`;
        }).join('');
    } catch (e) {
      sel.innerHTML = '<option value="">Gagal memuat akun</option>';
      err.textContent = e.message;
      err.classList.remove('hidden');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadUsers();

    document.getElementById('btnRefreshUsers').addEventListener('click', loadUsers);

    // Toggle lihat/sembunyikan password (memudahkan operator di HP)
    const passInput = document.getElementById('loginPassword');
    const btnEye = document.getElementById('btnTogglePass');
    btnEye.addEventListener('click', () => {
      const isHidden = passInput.type === 'password';
      passInput.type = isHidden ? 'text' : 'password';
      btnEye.textContent = isHidden ? 'Tutup' : 'Lihat';
    });

    document.getElementById('loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = document.getElementById('selectUser').value;
      const password = passInput.value.trim();
      const err = document.getElementById('loginError');
      err.classList.add('hidden');

      if (!user) {
        err.textContent = 'Silakan pilih akun operator terlebih dahulu.';
        err.classList.remove('hidden');
        return;
      }

      C.setLoading(true, 'Memverifikasi akun...');
      try {
        const res = await C.apiCall({ action: 'login', user, password });
        localStorage.setItem(C.SESSION_KEY, JSON.stringify(res.session));
        window.location.replace(res.session.route || 'timer.html');
      } catch (ex) {
        err.textContent = ex.message;
        err.classList.remove('hidden');
      } finally {
        C.setLoading(false);
      }
    });
  });
})();
