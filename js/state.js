import { BUSINESS_CONFIG } from './config.js';

const DAY_NAMES_SHORT = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const DAY_NAMES_LONG = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MONTH_NAMES_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatARS(amount) {
  return `$${Number(amount || 0).toLocaleString('es-AR')}`;
}

export function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function toLocalIso(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalIso(iso) {
  const [y, m, d] = String(iso).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function timeToMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(totalMin) {
  const h = String(Math.floor(totalMin / 60)).padStart(2, '0');
  const m = String(totalMin % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatShortDate(iso) {
  const d = parseLocalIso(iso);
  const todayIso = toLocalIso(new Date());
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = toLocalIso(tomorrow);

  let dayName = DAY_NAMES_SHORT[d.getDay()];
  if (iso === todayIso) dayName = 'HOY';
  else if (iso === tomorrowIso) dayName = 'MAÑ';

  return {
    dayName,
    dayNum: d.getDate(),
    month: MONTH_NAMES_SHORT[d.getMonth()],
    isOpenDay: BUSINESS_CONFIG.openDays.includes(d.getDay())
  };
}

export function formatDateLabel(iso) {
  if (!iso) return '';
  const d = parseLocalIso(iso);
  const todayIso = toLocalIso(new Date());
  if (iso === todayIso) return `Hoy ${d.getDate()} ${MONTH_NAMES_SHORT[d.getMonth()]}`;
  return `${DAY_NAMES_LONG[d.getDay()]} ${d.getDate()} ${MONTH_NAMES_SHORT[d.getMonth()]}`;
}

export function getDaySlots() {
  const slots = [];
  const start = BUSINESS_CONFIG.openHour * 60;
  const end = BUSINESS_CONFIG.closeHour * 60;
  for (let m = start; m < end; m += BUSINESS_CONFIG.slotIntervalMinutes) {
    slots.push(minutesToTime(m));
  }
  return slots;
}

export function getUpcomingCalendarDays(count = 14) {
  const days = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i++) {
    days.push(toLocalIso(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function getUpcomingOpenDays(count = 10) {
  const days = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (days.length < count) {
    if (BUSINESS_CONFIG.openDays.includes(cursor.getDay())) {
      days.push(toLocalIso(cursor));
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

export function isShopOpenNow(settings) {
  if (settings?.forceClosed) {
    return { open: false, label: 'Reservas pausadas hoy' };
  }
  const now = new Date();
  const isDayOpen = BUSINESS_CONFIG.openDays.includes(now.getDay());
  const hour = now.getHours();
  if (isDayOpen && hour >= BUSINESS_CONFIG.openHour && hour < BUSINESS_CONFIG.closeHour) {
    return { open: true, label: `Abierto hasta ${BUSINESS_CONFIG.closeHour}:00 hs` };
  }
  return { open: false, label: `Abre ${BUSINESS_CONFIG.openHour}:00 hs (Lun a Sáb)` };
}

function rangesOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA;
}

export function getAvailableBarbersForSlot(
  barbers,
  appointments,
  blockedSlots,
  settings,
  dateIso,
  timeStr,
  durationMin,
  preferredBarberId = 'any'
) {
  if (settings?.forceClosed) return [];
  const dateObj = parseLocalIso(dateIso);
  if (!BUSINESS_CONFIG.openDays.includes(dateObj.getDay())) return [];

  const slotStart = timeToMinutes(timeStr);
  const slotEnd = slotStart + Number(durationMin || 30);
  const closeMin = BUSINESS_CONFIG.closeHour * 60;
  if (slotEnd > closeMin) return [];

  const now = new Date();
  if (dateIso === toLocalIso(now)) {
    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (slotStart <= nowMin + 15) return [];
  }

  const realBarbers = barbers.filter((b) => b.id !== 'any');
  const candidates =
    preferredBarberId && preferredBarberId !== 'any'
      ? realBarbers.filter((b) => b.id === preferredBarberId)
      : realBarbers;

  return candidates.filter((barber) => {
    const isBlocked = (blockedSlots || []).some((blk) => {
      if (blk.date !== dateIso) return false;
      if (blk.barberId !== 'all' && blk.barberId !== barber.id) return false;
      if (blk.time === 'ALL') return true;
      const bStart = timeToMinutes(blk.time);
      const bEnd = bStart + BUSINESS_CONFIG.slotIntervalMinutes;
      return rangesOverlap(slotStart, slotEnd, bStart, bEnd);
    });
    if (isBlocked) return false;

    const hasAppt = (appointments || []).some((appt) => {
      if (appt.date !== dateIso) return false;
      if (appt.barberId !== barber.id) return false;
      if (appt.status === 'cancelado' || appt.status === 'no_asistio') return false;
      const aStart = timeToMinutes(appt.time);
      const aEnd = aStart + Number(appt.duration || 30);
      return rangesOverlap(slotStart, slotEnd, aStart, aEnd);
    });
    return !hasAppt;
  });
}

export function buildWhatsAppBookingText(appt) {
  const lines = [
    `Hola *${BUSINESS_CONFIG.name}*! 👋`,
    'Quiero confirmar mi turno:',
    `• *Servicio:* ${appt.serviceName} (${appt.duration} min)`,
    `• *Barbero:* ${appt.barberName}`,
    `• *Día y hora:* ${formatDateLabel(appt.date)} · ${appt.time} hs`,
    `• *Cliente:* ${appt.clientName}`,
    `• *Teléfono:* ${appt.clientPhone}`,
    `• *Total:* ${formatARS(appt.price)}`
  ];
  if (appt.note) lines.push(`• *Nota:* ${appt.note}`);
  lines.push('', '¡Gracias!');
  return lines.join('\n');
}

export function buildWhatsAppReminderText(appt) {
  return [
    `Hola ${appt.clientName}! 👋 Te recordamos tu turno en *${BUSINESS_CONFIG.name}*:`,
    `• ${appt.serviceName} con ${appt.barberName}`,
    `• ${formatDateLabel(appt.date)} a las *${appt.time} hs*`,
    `• Valor: ${formatARS(appt.price)}`,
    'Si necesitás reprogramar, avisanos por acá. ¡Te esperamos!'
  ].join('\n');
}