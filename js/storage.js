import { INITIAL_SERVICES, buildSeedAppointments } from './config.js';
import { getUpcomingOpenDays } from './state.js';

const STORAGE_KEY = 'barberia_corrientes_demo_v2';

export function buildInitialState() {
  const openDays = getUpcomingOpenDays(2);
  const todayStr = openDays[0];
  const nextOpenStr = openDays[1] || openDays[0];

  return {
    services: INITIAL_SERVICES.map((s) => ({ ...s })),
    appointments: buildSeedAppointments(todayStr, nextOpenStr),
    blockedSlots: [],
    myBookingIds: [],
    settings: {
      showSeasonalBanner: true,
      forceClosed: false
    }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildInitialState();
      saveState(seed);
      return seed;
    }
    const parsed = JSON.parse(raw);
    const fallback = buildInitialState();
    return {
      services: Array.isArray(parsed.services) && parsed.services.length ? parsed.services : fallback.services,
      appointments: Array.isArray(parsed.appointments) ? parsed.appointments : fallback.appointments,
      blockedSlots: Array.isArray(parsed.blockedSlots) ? parsed.blockedSlots : [],
      myBookingIds: Array.isArray(parsed.myBookingIds) ? parsed.myBookingIds : [],
      settings: {
        showSeasonalBanner: parsed.settings?.showSeasonalBanner ?? true,
        forceClosed: parsed.settings?.forceClosed ?? false
      }
    };
  } catch {
    return buildInitialState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Silenciar si el navegador bloquea storage
  }
}

export function resetState() {
  const fresh = buildInitialState();
  saveState(fresh);
  return fresh;
}