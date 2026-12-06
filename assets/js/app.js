import { initLiveDate, getQueryParam } from './modules/utils.js';
import { requireAuth, initLoginPage, getUserRole, setUserRole, clearUserRole, isMahasiswa, logoutToLogin } from './modules/auth.js';
import { initExploreFilters } from './modules/explore.js';
import { initZoneDetail } from './modules/zone-detail.js';
import { initDynamicQRCode, initTicketCountdown } from './modules/ticket.js';
import { initActiveParkingState, initActiveParkingTimer, initActiveParkingActions } from './modules/active-parking.js';
import { initHistoryDataTable } from './modules/history.js';

// Redirect ke halaman login jika belum memilih peran pada sesi ini
requireAuth();

// Re-export helpers if needed by other components
export {
  getQueryParam,
  getUserRole,
  setUserRole,
  clearUserRole,
  isMahasiswa,
  logoutToLogin,
  initLiveDate,
  initLoginPage,
  initExploreFilters,
  initZoneDetail,
  initDynamicQRCode,
  initTicketCountdown,
  initActiveParkingState,
  initActiveParkingTimer,
  initActiveParkingActions,
  initHistoryDataTable
};

document.addEventListener('DOMContentLoaded', function () {
  initLoginPage();
  initLiveDate();
  initExploreFilters();
  initZoneDetail();
  initTicketCountdown();
  initDynamicQRCode();
  initActiveParkingState();
  initActiveParkingTimer();
  initActiveParkingActions();
  initHistoryDataTable();
});
