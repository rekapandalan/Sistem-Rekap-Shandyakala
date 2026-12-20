(function () {
  const C = window.APP_CONFIG;

  // Jika sesi masih tersimpan (dan bukan checker), langsung arahkan sesuai role
  const existing = C.getSession();
  if (existing && existing.route) {
    if (existing.route === 'checker.html') {
      localStorage.removeItem(C.SESSION_KEY);
    } else {
      window.location.replace(existing.route);
      return;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('loginForm');
    const roleSelect = document.getElementById('roleSelect');
    const passInput = document.getElementById('passwordInput');
    const toggleBtn = document.getElementById('togglePasswordBtn');
    const eyeOpen = document.getElementById('eyeOpenIcon');
    const eyeClosed = document.getElementById('eyeClosedIcon');
    const errBox = document.getElementById('loginError');
    const submitBtn = document.getElementById('loginSubmitBtn');
    const spinner = document.getElementById('loginSpinner');
    const btnText = document.getElementById('loginBtnText');

    function showError(msg) {
      if (!errBox) return;
      errBox.textContent = msg;
      errBox.classList.remove('hidden');
    }

    function hideError() {
      if (!errBox) return;
      errBox.textContent = '';
      errBox.classList.add('hidden');
    }

    function setSubmitting(loading) {
      submitBtn.disabled = loading;
      spinner.classList.toggle('hidden', !loading);
      btnText.textContent = loading ? 'Memverifikasi...' : 'Masuk';
    }

    // Toggle lihat / sembunyikan password
    if (toggleBtn && passInput) {
      toggleBtn.addEventListener('click', () => {
        const isHidden = passInput.type === 'password';
        passInput.type = isHidden ? 'text' : 'password';
        toggleBtn.setAttribute('aria-pressed', String(isHidden));
        toggleBtn.setAttribute('aria-label', isHidden ? 'Sembunyikan password' : 'Tampilkan password');
        if (eyeOpen && eyeClosed) {
          eyeOpen.classList.toggle('hidden', isHidden);
          eyeClosed.classList.toggle('hidden', !isHidden);
        }
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideError();

        const user = (roleSelect.value || '').trim();
        const password = (passInput.value || '').trim();

        if (!user) {
          showError('Silakan pilih role terlebih dahulu.');
          roleSelect.focus();
          return;
        }

        if (!password) {
          showError('Silakan masukkan password terlebih dahulu.');
          passInput.focus();
          return;
        }

        setSubmitting(true);
        try {
          const res = await C.apiCall({ action: 'login', user, password });
          const session = res.session || {};
          let targetRoute = session.route || (user === 'Timer' ? 'timer.html' : 'rekap.html');

          if (targetRoute === 'checker.html') {
            throw new Error('Role checker sudah dinonaktifkan.');
          }

          localStorage.setItem(C.SESSION_KEY, JSON.stringify(session));
          window.location.replace(targetRoute);
        } catch (ex) {
          showError(ex.message || 'Login gagal. Periksa role dan password.');
        } finally {
          setSubmitting(false);
        }
      });
    }
  });
})();
