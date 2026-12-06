import { isMahasiswa, logoutToLogin } from '../modules/auth.js';

export class SimparkHeader extends HTMLElement {
  connectedCallback() {
    const active = this.getAttribute('active') || 'home';
    const rootPath = this.getAttribute('root-path') || './';
    const showProfile = isMahasiswa();

    const homeUrl = rootPath === './' ? 'index.html' : '../index.html';
    const exploreUrl = rootPath === './' ? 'pages/explore.html' : 'explore.html';
    const activeUrl = rootPath === './' ? 'pages/active.html' : 'active.html';
    const historyUrl = rootPath === './' ? 'pages/history.html' : 'history.html';

    const desktopProfileHtml = showProfile ? `
      <div class="dropdown">
        <button type="button" class="nav-profile-btn" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Profil Mahasiswa UB" title="Profil Mahasiswa UB">
          <i class="bi bi-person-circle"></i>
        </button>
        <ul class="dropdown-menu dropdown-menu-end nav-profile-dropdown mt-2">
          <li class="px-3 py-2">
            <div class="fw-semibold" style="font-size: 14px; color: var(--text-default);">Mahasiswa UB</div>
            <div class="text-caption" style="font-size: 12px;">Akun Kampus Aktif</div>
          </li>
          <li><hr class="dropdown-divider my-1"></li>
          <li>
            <button type="button" class="dropdown-item text-danger d-flex align-items-center gap-2 js-simpark-logout">
              <i class="bi bi-box-arrow-right"></i> Keluar
            </button>
          </li>
        </ul>
      </div>
    ` : '';

    const mobileProfileHtml = showProfile ? `
      <div class="dropup bottom-nav-item">
        <button type="button" class="border-0 bg-transparent text-reset d-flex align-items-center justify-content-center w-100 h-100" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Profil Mahasiswa UB" title="Profil Mahasiswa UB">
          <i class="bi bi-person-circle bottom-nav-icon"></i>
        </button>
        <ul class="dropdown-menu dropdown-menu-end nav-profile-dropdown mb-2">
          <li class="px-3 py-2">
            <div class="fw-semibold" style="font-size: 14px; color: var(--text-default);">Mahasiswa UB</div>
            <div class="text-caption" style="font-size: 12px;">Akun Kampus Aktif</div>
          </li>
          <li><hr class="dropdown-divider my-1"></li>
          <li>
            <button type="button" class="dropdown-item text-danger d-flex align-items-center gap-2 js-simpark-logout">
              <i class="bi bi-box-arrow-right"></i> Keluar
            </button>
          </li>
        </ul>
      </div>
    ` : '';

    this.innerHTML = `
      <!-- Top Header (Desktop Only) -->
      <header class="container-xxl mt-2 mt-md-3 d-none d-md-block">
        <div class="app-header d-flex align-items-center justify-content-between">
          <a href="${homeUrl}" class="text-decoration-none">
            <div class="brand-title">SIMPARK-UB</div>
            <div class="brand-subtitle">Smart Parking UB</div>
          </a>

          <!-- Desktop Navigation -->
          <nav class="d-flex align-items-center gap-2">
            <a href="${homeUrl}" class="nav-item-btn ${active === 'home' ? 'active' : ''}"><i class="bi bi-house-door me-1"></i> Beranda</a>
            <a href="${exploreUrl}" class="nav-item-btn ${active === 'explore' ? 'active' : ''}"><i class="bi bi-geo-alt me-1"></i> Cari Parkir</a>
            <a href="${activeUrl}" class="nav-item-btn ${active === 'active' ? 'active' : ''}"><i class="bi bi-p-circle me-1"></i> Parkiran Aktif</a>
            <a href="${historyUrl}" class="nav-item-btn ${active === 'history' ? 'active' : ''}"><i class="bi bi-clock-history me-1"></i> Riwayat</a>
            ${desktopProfileHtml}
          </nav>
        </div>
      </header>

      <!-- Mobile Bottom Navigation Bar -->
      <nav class="simpark-bottom-nav d-flex d-md-none">
        <a href="${homeUrl}" class="bottom-nav-item ${active === 'home' ? 'active' : ''}">
          <i class="bi bi-house-door bottom-nav-icon"></i>
          <span class="bottom-nav-label">Beranda</span>
        </a>
        <a href="${exploreUrl}" class="bottom-nav-item ${active === 'explore' ? 'active' : ''}">
          <i class="bi bi-geo-alt bottom-nav-icon"></i>
          <span class="bottom-nav-label">Cari</span>
        </a>
        <a href="${activeUrl}" class="bottom-nav-item ${active === 'active' ? 'active' : ''}">
          <i class="bi bi-p-circle bottom-nav-icon"></i>
          <span class="bottom-nav-label">Aktif</span>
        </a>
        <a href="${historyUrl}" class="bottom-nav-item ${active === 'history' ? 'active' : ''}">
          <i class="bi bi-clock-history bottom-nav-icon"></i>
          <span class="bottom-nav-label">Riwayat</span>
        </a>
        ${mobileProfileHtml}
      </nav>
    `;

    const logoutBtns = this.querySelectorAll('.js-simpark-logout');
    for (let i = 0; i < logoutBtns.length; i++) {
      logoutBtns[i].addEventListener('click', function () {
        logoutToLogin();
      });
    }
  }
}
customElements.define('simpark-header', SimparkHeader);
