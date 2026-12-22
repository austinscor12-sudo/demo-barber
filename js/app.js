import { loadState, resetState, saveState } from './storage.js';
import { initClientUI, renderClientView } from './ui.js';
import { initAdminUI, renderAdminView } from './admin.js';

let state = loadState();

function persistAndRender() {
  saveState(state);
  renderClientView(ctx);
  renderAdminView(ctx);
}

function switchView(target) {
  const isAdmin = target === 'admin';
  document.getElementById('clientView').classList.toggle('active', !isAdmin);
  document.getElementById('adminView').classList.toggle('active', isAdmin);
  document.getElementById('btnSwitchClient').classList.toggle('active', !isAdmin);
  document.getElementById('btnSwitchAdmin').classList.toggle('active', isAdmin);
  document.getElementById('wizardBottomBar').classList.toggle('hidden', isAdmin);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initIntroSplash() {
  const splash = document.getElementById('introSplash');
  if (!splash) return;

  if (document.documentElement.classList.contains('skip-intro')) {
    splash.remove();
    return;
  }

  const logoImg = document.getElementById('introLogoImg');
  const logoFallback = document.getElementById('introLogoFallback');
  if (logoImg && logoFallback) {
    logoImg.addEventListener('error', () => {
      logoImg.classList.add('hidden');
      logoFallback.classList.remove('hidden');
    });
    if (logoImg.complete && logoImg.naturalWidth === 0) {
      logoImg.classList.add('hidden');
      logoFallback.classList.remove('hidden');
    }
  }

  document.body.classList.add('intro-lock');

  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let closed = false;
  let autoTimer = null;

  const onKeyDown = (e) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
      finish();
    }
  };

  const finish = () => {
    if (closed) return;
    closed = true;
    if (autoTimer) clearTimeout(autoTimer);
    window.removeEventListener('keydown', onKeyDown);
    try {
      sessionStorage.setItem('bc_intro_shown_v1', '1');
    } catch {
      // Ignorar si el navegador restringe sessionStorage
    }
    splash.classList.add('is-leaving');
    document.body.classList.remove('intro-lock');
    setTimeout(() => {
      splash.remove();
    }, 460);
  };

  splash.addEventListener('click', finish);

  const skipBtn = document.getElementById('introSkipBtn');
  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      finish();
    });
  }

  window.addEventListener('keydown', onKeyDown);
  autoTimer = setTimeout(finish, reducedMotion ? 650 : 1950);
}

const ctx = {
  getState: () => state,
  switchView,
  addAppointment: (appt, trackAsMine = false) => {
    state.appointments = [...state.appointments, appt];
    if (trackAsMine && !state.myBookingIds.includes(appt.id)) {
      state.myBookingIds = [...state.myBookingIds, appt.id];
    }
    persistAndRender();
  },
  updateAppointmentStatus: (id, status) => {
    state.appointments = state.appointments.map((a) => (a.id === id ? { ...a, status } : a));
    persistAndRender();
  },
  updateSettings: (partial) => {
    state.settings = { ...state.settings, ...partial };
    persistAndRender();
  },
  addBlockedSlot: (blk) => {
    state.blockedSlots = [...state.blockedSlots, blk];
    persistAndRender();
  },
  removeBlockedSlot: (id) => {
    state.blockedSlots = state.blockedSlots.filter((b) => b.id !== id);
    persistAndRender();
  },
  updateServices: (services) => {
    state.services = services;
    persistAndRender();
  },
  resetDemo: () => {
    state = resetState();
    renderClientView(ctx);
    renderAdminView(ctx);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  initIntroSplash();

  document.getElementById('btnSwitchClient').addEventListener('click', () => switchView('client'));
  document.getElementById('btnSwitchAdmin').addEventListener('click', () => switchView('admin'));

  initClientUI(ctx);
  initAdminUI(ctx);

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});