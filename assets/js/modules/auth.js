const AUTH_STORAGE_KEY = 'simpark_user_role';

export function getUserRole() {
  try {
    return sessionStorage.getItem(AUTH_STORAGE_KEY);
  } catch (e) {
    return null;
  }
}

export function setUserRole(role) {
  try {
    sessionStorage.setItem(AUTH_STORAGE_KEY, role);
  } catch (e) {}
}

export function clearUserRole() {
  try {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (e) {}
}

export function isMahasiswa() {
  return getUserRole() === 'mahasiswa';
}

export function getLoginUrl() {
  const path = window.location.pathname;
  if (path.indexOf('/pages/') !== -1) {
    return 'login.html';
  }
  return 'pages/login.html';
}

export function isLoginPage() {
  const path = window.location.pathname;
  return path.endsWith('/login.html') || path.endsWith('login.html');
}

export function requireAuth() {
  if (isLoginPage()) return;

  const role = getUserRole();
  if (role !== 'mahasiswa' && role !== 'guest') {
    window.location.replace(getLoginUrl());
  }
}

export function logoutToLogin() {
  clearUserRole();
  window.location.href = getLoginUrl();
}

export function initLoginPage() {
  const btnMahasiswa = document.getElementById('btn-login-mahasiswa');
  const btnGuest = document.getElementById('btn-login-guest');
  if (!btnMahasiswa && !btnGuest) return;

  if (btnMahasiswa) {
    btnMahasiswa.addEventListener('click', function () {
      setUserRole('mahasiswa');
      window.location.href = '../index.html';
    });
  }

  if (btnGuest) {
    btnGuest.addEventListener('click', function () {
      setUserRole('guest');
      window.location.href = '../index.html';
    });
  }
}
