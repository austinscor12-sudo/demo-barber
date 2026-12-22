import { BUSINESS_CONFIG, HIGHLIGHTS_DATA, INITIAL_BARBERS } from './config.js';
import {
  escapeHtml,
  formatARS,
  formatDateLabel,
  formatShortDate,
  getAvailableBarbersForSlot,
  getDaySlots,
  getUpcomingCalendarDays,
  isShopOpenNow,
  buildWhatsAppBookingText,
  generateId
} from './state.js';

const ICONS = {
  scissors: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>',
  smile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'
};

const STATUS_LABELS = {
  confirmado: 'Confirmado',
  atendido: 'Atendido',
  no_asistio: 'No asistió',
  cancelado: 'Cancelado'
};

const wizard = {
  step: 1,
  serviceId: null,
  barberId: 'any',
  date: null,
  time: null,
  clientName: '',
  clientPhone: '',
  note: '',
  nameError: '',
  phoneError: ''
};

export function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast${type === 'error' ? ' error' : ''}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

export function openModal(title, htmlContent) {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = htmlContent;
  document.getElementById('appModal').classList.remove('hidden');
}

export function closeModal() {
  document.getElementById('appModal').classList.add('hidden');
}

function attachOptionalImages() {
  const logoImg = document.getElementById('headerLogoImg');
  const logoFallback = document.getElementById('headerLogoFallback');
  if (logoImg) {
    const showLogo = () => {
      logoImg.classList.remove('hidden');
      logoFallback?.classList.add('hidden');
    };
    const hideLogo = () => {
      logoImg.classList.add('hidden');
      logoFallback?.classList.remove('hidden');
    };
    logoImg.addEventListener('load', showLogo);
    logoImg.addEventListener('error', hideLogo);
    if (logoImg.complete && logoImg.naturalWidth > 0) showLogo();
  }

  const heroImg = document.getElementById('heroBgImg');
  if (heroImg) {
    heroImg.addEventListener('load', () => heroImg.classList.remove('hidden'));
    heroImg.addEventListener('error', () => heroImg.classList.add('hidden'));
    if (heroImg.complete && heroImg.naturalWidth > 0) heroImg.classList.remove('hidden');
  }
}

export function initClientUI(ctx) {
  attachOptionalImages();

  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('modalBackdrop').addEventListener('click', closeModal);

  document.getElementById('btnBrandHome').addEventListener('click', () => {
    ctx.switchView('client');
    wizard.step = 1;
    renderClientView(ctx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('btnHeroBook').addEventListener('click', () => {
    document.getElementById('bookingSection').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('btnHeroGallery').addEventListener('click', () => {
    document.getElementById('highlightsSection').scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('btnMyBookings').addEventListener('click', () => {
    openMyBookingsModal(ctx);
  });

  document.getElementById('wizardBackBtn').addEventListener('click', () => {
    if (wizard.step > 1) {
      wizard.step -= 1;
      renderClientView(ctx);
      scrollWizardTop();
    }
  });

  document.getElementById('wizardBottomCta').addEventListener('click', () => {
    handleBottomCta(ctx);
  });

  renderHighlights();
  renderClientView(ctx);
}

function scrollWizardTop() {
  if (wizard.step === 1) {
    document.getElementById('bookingSection').scrollIntoView({ behavior: 'smooth' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function renderHighlights() {
  const grid = document.getElementById('highlightsGrid');
  grid.innerHTML = HIGHLIGHTS_DATA.map(
    (h) => `
      <button class="highlight-item" type="button" data-highlight-id="${escapeHtml(h.id)}">
        <span class="highlight-ring">
          <span class="highlight-inner">${ICONS[h.icon] || ICONS.star}</span>
        </span>
        <span class="highlight-title">${escapeHtml(h.label)}</span>
      </button>
    `
  ).join('');

  grid.querySelectorAll('[data-highlight-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = HIGHLIGHTS_DATA.find((h) => h.id === btn.dataset.highlightId);
      if (!item) return;
      openModal(
        item.title,
        `
          <p class="muted">${escapeHtml(item.summary)}</p>
          <div class="highlight-modal-grid mt-12">
            ${item.items
              .map(
                (sub) => `
                  <div class="highlight-feature-card">
                    <strong>${escapeHtml(sub.title)}</strong>
                    <p class="muted small mt-4">${escapeHtml(sub.text)}</p>
                  </div>
                `
              )
              .join('')}
          </div>
        `
      );
    });
  });
}

function renderHeaderStatus(state) {
  const pill = document.getElementById('shopStatusPill');
  const text = document.getElementById('shopStatusText');
  const status = isShopOpenNow(state.settings);
  pill.className = `status-pill ${status.open ? 'status-open' : 'status-closed'}`;
  text.textContent = status.label;

  const banner = document.getElementById('seasonalBanner');
  document.getElementById('seasonalBannerText').textContent = BUSINESS_CONFIG.seasonalText;
  banner.classList.toggle('hidden', !state.settings.showSeasonalBanner);

  const countBadge = document.getElementById('myBookingsCount');
  const myActiveCount = state.appointments.filter(
    (a) => state.myBookingIds.includes(a.id) && a.status === 'confirmado'
  ).length;
  countBadge.textContent = String(myActiveCount);
  countBadge.classList.toggle('hidden', myActiveCount === 0);
}

function getSelectedService(services) {
  const active = services.filter((s) => s.active);
  if (!wizard.serviceId || !active.some((s) => s.id === wizard.serviceId)) {
    wizard.serviceId = active[0]?.id || null;
  }
  return active.find((s) => s.id === wizard.serviceId) || null;
}

function getDayAvailability(state, service, dateIso) {
  const slots = getDaySlots();
  let count = 0;
  for (const time of slots) {
    const free = getAvailableBarbersForSlot(
      INITIAL_BARBERS,
      state.appointments,
      state.blockedSlots,
      state.settings,
      dateIso,
      time,
      service.duration,
      wizard.barberId
    );
    if (free.length > 0) count++;
  }
  return count;
}

function ensureValidDate(state, service) {
  const days = getUpcomingCalendarDays(14);
  if (wizard.date && days.includes(wizard.date) && getDayAvailability(state, service, wizard.date) > 0) {
    return days;
  }
  const firstOpen = days.find((d) => getDayAvailability(state, service, d) > 0);
  wizard.date = firstOpen || days[0];
  wizard.time = null;
  return days;
}

function renderStepHeader() {
  const metaMap = {
    1: '1 de 4 · Barbería',
    2: '2 de 4 · Barbero',
    3: '3 de 4 · Día y hora',
    4: '4 de 4 · Tus datos'
  };
  const titleMap = {
    1: '¿Qué querés reservar?',
    2: '¿Con quién te cortás?',
    3: 'Elegí día y horario',
    4: 'Confirmá tu reserva'
  };

  document.getElementById('wizardBackBtn').classList.toggle('hidden', wizard.step === 1);
  document.getElementById('wizardStepMeta').textContent = metaMap[wizard.step];
  document.getElementById('wizardQuestion').textContent = titleMap[wizard.step];

  const segs = document.querySelectorAll('#wizardProgress .progress-seg');
  segs.forEach((seg, idx) => {
    const stepNum = idx + 1;
    seg.classList.toggle('done', stepNum < wizard.step);
    seg.classList.toggle('active', stepNum === wizard.step);
  });

  // En paso 1 mostramos portada y destacadas; en pasos 2–4 modo foco
  const isLandingStep = wizard.step === 1;
  document.getElementById('heroSection').classList.toggle('hidden', !isLandingStep);
  document.getElementById('highlightsSection').classList.toggle('hidden', !isLandingStep);
}

function renderStep1(ctx, body, state) {
  const activeServices = state.services.filter((s) => s.active);
  getSelectedService(state.services);

  body.innerHTML = `
    <div class="option-list">
      ${activeServices
        .map(
          (svc) => `
            <button
              type="button"
              class="option-row ${wizard.serviceId === svc.id ? 'selected' : ''}"
              data-service-id="${escapeHtml(svc.id)}"
            >
              ${
                svc.img
                  ? `<img src="${escapeHtml(svc.img)}" alt="${escapeHtml(svc.name)}" class="service-thumb" loading="lazy" onerror="this.style.display='none'" />`
                  : ''
              }
              <div class="option-content">
                <div class="option-top">
                  <span class="option-cat">${escapeHtml(svc.category)}</span>
                  <span class="option-dur">${svc.duration} min</span>
                </div>
                <div class="option-title">${escapeHtml(svc.name)}</div>
                <div class="option-desc">${escapeHtml(svc.description || '')}</div>
                <div class="option-price">${formatARS(svc.price)}</div>
              </div>
              <span class="radio-circle" aria-hidden="true"></span>
            </button>
          `
        )
        .join('')}
    </div>
  `;

  body.querySelectorAll('[data-service-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wizard.serviceId = btn.dataset.serviceId;
      wizard.time = null;
      body.querySelectorAll('.option-row').forEach((row) => row.classList.remove('selected'));
      btn.classList.add('selected');
      renderBottomBar(ctx);
      setTimeout(() => {
        wizard.step = 2;
        renderClientView(ctx);
        scrollWizardTop();
      }, 170);
    });
  });
}

function renderStep2(ctx, body, service) {
  body.innerHTML = `
    <div class="agenda-context-card">
      <div class="context-avatar">✂</div>
      <div class="context-info">
        <strong>${escapeHtml(service.name)}</strong>
        <span>${service.duration} min · ${formatARS(service.price)}</span>
      </div>
      <button type="button" class="context-change" data-go-step="1">Cambiar</button>
    </div>

    <div class="option-list">
      ${INITIAL_BARBERS.map(
        (b) => `
          <button
            type="button"
            class="option-row ${wizard.barberId === b.id ? 'selected' : ''}"
            data-barber-id="${escapeHtml(b.id)}"
          >
            <span class="barber-avatar">${escapeHtml(b.initials)}</span>
            <div class="option-content">
              <div class="option-title">${escapeHtml(b.name)}</div>
              <div class="option-desc">${escapeHtml(b.role)}</div>
            </div>
            <span class="radio-circle" aria-hidden="true"></span>
          </button>
        `
      ).join('')}
    </div>
  `;

  body.querySelector('[data-go-step="1"]').addEventListener('click', () => {
    wizard.step = 1;
    renderClientView(ctx);
    scrollWizardTop();
  });

  body.querySelectorAll('[data-barber-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wizard.barberId = btn.dataset.barberId;
      wizard.time = null;
      body.querySelectorAll('.option-row').forEach((row) => row.classList.remove('selected'));
      btn.classList.add('selected');
      setTimeout(() => {
        wizard.step = 3;
        renderClientView(ctx);
        scrollWizardTop();
      }, 170);
    });
  });
}

function renderStep3(ctx, body, state, service) {
  const barber = INITIAL_BARBERS.find((b) => b.id === wizard.barberId) || INITIAL_BARBERS[0];
  const calendarDays = ensureValidDate(state, service);
  const allSlots = getDaySlots();

  const freeSlots = allSlots.filter((time) => {
    const free = getAvailableBarbersForSlot(
      INITIAL_BARBERS,
      state.appointments,
      state.blockedSlots,
      state.settings,
      wizard.date,
      time,
      service.duration,
      wizard.barberId
    );
    return free.length > 0;
  });

  if (wizard.time && !freeSlots.includes(wizard.time)) {
    wizard.time = null;
  }

  body.innerHTML = `
    <div class="agenda-context-card">
      <div class="context-avatar">${escapeHtml(barber.initials)}</div>
      <div class="context-info">
        <strong>Agenda de ${escapeHtml(barber.name)}</strong>
        <span>${escapeHtml(service.name)} · ${service.duration} min</span>
      </div>
      <button type="button" class="context-change" data-go-step="2">Cambiar</button>
    </div>

    <div class="dates-scroll">
      ${calendarDays
        .map((iso) => {
          const info = formatShortDate(iso);
          const count = getDayAvailability(state, service, iso);
          const disabled = !info.isOpenDay || count === 0;
          return `
            <button
              type="button"
              class="date-chip ${wizard.date === iso ? 'selected' : ''}"
              data-date="${iso}"
              ${disabled ? 'disabled' : ''}
            >
              <span class="date-chip-day">${info.dayName}</span>
              <span class="date-chip-num">${info.dayNum}</span>
              <span class="date-dot ${count > 0 ? 'has-slots' : ''}" aria-hidden="true"></span>
            </button>
          `;
        })
        .join('')}
    </div>

    <div class="slots-head">
      <span>Horarios disponibles</span>
      <span>${freeSlots.length} libres</span>
    </div>

    <div class="slots-list">
      ${
        freeSlots.length > 0
          ? freeSlots
              .map(
                (time) => `
                  <button
                    type="button"
                    class="slot-row ${wizard.time === time ? 'selected' : ''}"
                    data-time="${time}"
                  >
                    <span>${time}</span>
                    <span class="radio-circle" aria-hidden="true"></span>
                  </button>
                `
              )
              .join('')
          : '<div class="empty-state">No quedan horarios libres este día. Probá otra fecha con puntito verde.</div>'
      }
    </div>
  `;

  body.querySelector('[data-go-step="2"]').addEventListener('click', () => {
    wizard.step = 2;
    renderClientView(ctx);
    scrollWizardTop();
  });

  body.querySelectorAll('[data-date]:not(:disabled)').forEach((btn) => {
    btn.addEventListener('click', () => {
      wizard.date = btn.dataset.date;
      wizard.time = null;
      renderClientView(ctx);
    });
  });

  body.querySelectorAll('[data-time]').forEach((btn) => {
    btn.addEventListener('click', () => {
      wizard.time = btn.dataset.time;
      body.querySelectorAll('.slot-row').forEach((row) => row.classList.remove('selected'));
      btn.classList.add('selected');
      renderBottomBar(ctx);
    });
  });
}

function renderStep4(ctx, body, service) {
  const barber = INITIAL_BARBERS.find((b) => b.id === wizard.barberId) || INITIAL_BARBERS[0];

  body.innerHTML = `
    <div class="agenda-context-card">
      <div class="context-avatar">${escapeHtml(barber.initials)}</div>
      <div class="context-info">
        <strong>${escapeHtml(service.name)} · ${escapeHtml(barber.name)}</strong>
        <span>${formatDateLabel(wizard.date)} · ${escapeHtml(wizard.time)} hs · ${service.duration} min</span>
      </div>
      <button type="button" class="context-change" data-go-step="3">Cambiar</button>
    </div>

    <form id="wizardConfirmForm" class="wizard-form" novalidate>
      <div class="field-block">
        <label for="clientName">Nombre y apellido</label>
        <input
          id="clientName"
          type="text"
          class="${wizard.nameError ? 'input-error' : ''}"
          placeholder="Tu nombre"
          value="${escapeHtml(wizard.clientName)}"
          autocomplete="name"
        />
        <div id="errClientName" class="field-error">${escapeHtml(wizard.nameError)}</div>
      </div>

      <div class="field-block">
        <label for="clientPhone">Teléfono / WhatsApp</label>
        <input
          id="clientPhone"
          type="tel"
          class="${wizard.phoneError ? 'input-error' : ''}"
          placeholder="3794 032431"
          value="${escapeHtml(wizard.clientPhone)}"
          autocomplete="tel"
        />
        <div id="errClientPhone" class="field-error">${escapeHtml(wizard.phoneError)}</div>
      </div>

      <div class="field-block">
        <label for="clientNote">Nota (opcional)</label>
        <input
          id="clientNote"
          type="text"
          placeholder="Ej: Fade medio con navaja"
          value="${escapeHtml(wizard.note)}"
        />
      </div>
    </form>
  `;

  body.querySelector('[data-go-step="3"]').addEventListener('click', () => {
    wizard.step = 3;
    renderClientView(ctx);
    scrollWizardTop();
  });

  const nameInput = body.querySelector('#clientName');
  const phoneInput = body.querySelector('#clientPhone');
  const noteInput = body.querySelector('#clientNote');

  nameInput.addEventListener('input', () => {
    wizard.clientName = nameInput.value;
    if (wizard.clientName.trim().length >= 2) {
      wizard.nameError = '';
      nameInput.classList.remove('input-error');
      body.querySelector('#errClientName').textContent = '';
    }
  });

  phoneInput.addEventListener('input', () => {
    wizard.clientPhone = phoneInput.value;
    const digits = wizard.clientPhone.replace(/\D/g, '');
    if (digits.length >= 8) {
      wizard.phoneError = '';
      phoneInput.classList.remove('input-error');
      body.querySelector('#errClientPhone').textContent = '';
    }
  });

  noteInput.addEventListener('input', () => {
    wizard.note = noteInput.value;
  });

  body.querySelector('#wizardConfirmForm').addEventListener('submit', (e) => {
    e.preventDefault();
    submitBooking(ctx);
  });
}

function renderBottomBar(ctx) {
  const bar = document.getElementById('wizardBottomBar');
  const isClientViewActive = document.getElementById('clientView').classList.contains('active');
  bar.classList.toggle('hidden', !isClientViewActive);
  if (!isClientViewActive) return;

  const service = getSelectedService(ctx.getState().services);
  document.getElementById('wizardBottomTotal').textContent = service ? formatARS(service.price) : '$0';

  const sub = document.getElementById('wizardBottomSub');
  const cta = document.getElementById('wizardBottomCta');

  if (wizard.step === 1) {
    sub.textContent = service ? `${service.name} · ${service.duration} min` : 'Elegí un servicio';
    cta.textContent = 'Continuar';
  } else if (wizard.step === 2) {
    const barber = INITIAL_BARBERS.find((b) => b.id === wizard.barberId);
    sub.textContent = barber ? barber.name : 'Elegí un barbero';
    cta.textContent = 'Continuar';
  } else if (wizard.step === 3) {
    sub.textContent = wizard.time ? `${formatDateLabel(wizard.date)} · ${wizard.time} hs` : 'Tocá un horario libre';
    cta.textContent = 'Continuar';
  } else {
    sub.textContent = `${formatDateLabel(wizard.date)} · ${wizard.time || ''} hs`;
    cta.textContent = 'Confirmar reserva';
  }
}

function handleBottomCta(ctx) {
  if (wizard.step === 1) {
    if (!wizard.serviceId) {
      showToast('Elegí un servicio para continuar.', 'error');
      return;
    }
    wizard.step = 2;
    renderClientView(ctx);
    scrollWizardTop();
  } else if (wizard.step === 2) {
    wizard.step = 3;
    renderClientView(ctx);
    scrollWizardTop();
  } else if (wizard.step === 3) {
    if (!wizard.date || !wizard.time) {
      showToast('Seleccioná un horario libre para continuar.', 'error');
      return;
    }
    wizard.step = 4;
    renderClientView(ctx);
    scrollWizardTop();
  } else {
    submitBooking(ctx);
  }
}

function submitBooking(ctx) {
  const state = ctx.getState();
  const service = state.services.find((s) => s.id === wizard.serviceId && s.active);
  if (!service) {
    showToast('El servicio seleccionado ya no está disponible.', 'error');
    wizard.step = 1;
    renderClientView(ctx);
    return;
  }

  let hasError = false;
  const cleanName = wizard.clientName.trim();
  const cleanPhone = wizard.clientPhone.trim();
  const digits = cleanPhone.replace(/\D/g, '');

  if (cleanName.length < 2) {
    wizard.nameError = 'Escribí tu nombre y apellido.';
    hasError = true;
  } else {
    wizard.nameError = '';
  }

  if (digits.length < 8) {
    wizard.phoneError = 'Revisá el teléfono, por ejemplo 3794 032431.';
    hasError = true;
  } else {
    wizard.phoneError = '';
  }

  if (hasError) {
    renderClientView(ctx);
    const firstErr = document.querySelector('.input-error');
    if (firstErr) firstErr.focus();
    return;
  }

  const freeBarbers = getAvailableBarbersForSlot(
    INITIAL_BARBERS,
    state.appointments,
    state.blockedSlots,
    state.settings,
    wizard.date,
    wizard.time,
    service.duration,
    wizard.barberId
  );

  if (freeBarbers.length === 0) {
    showToast('Ese horario acaba de ocuparse. Elegí otro.', 'error');
    wizard.time = null;
    wizard.step = 3;
    renderClientView(ctx);
    return;
  }

  const assigned = freeBarbers[0];
  const newAppointment = {
    id: generateId('turno'),
    clientName: cleanName,
    clientPhone: cleanPhone,
    note: wizard.note.trim(),
    serviceId: service.id,
    serviceName: service.name,
    price: service.price,
    duration: service.duration,
    barberId: assigned.id,
    barberName: assigned.name,
    date: wizard.date,
    time: wizard.time,
    status: 'confirmado',
    createdAt: Date.now()
  };

  ctx.addAppointment(newAppointment, true);

  const previewMsg = buildWhatsAppBookingText(newAppointment);
  wizard.time = null;
  wizard.note = '';
  wizard.nameError = '';
  wizard.phoneError = '';
  wizard.step = 1;
  renderClientView(ctx);

  openModal(
    '¡Reserva registrada en la demo!',
    `
      <p class="muted small">
        Ya quedó agendada en <strong>Mis turnos</strong> y en el <strong>Panel Dueño</strong>.
        En la versión real este mensaje se envía directo al WhatsApp <strong>${BUSINESS_CONFIG.phoneDisplay}</strong>:
      </p>
      <div class="wa-preview mt-12">${escapeHtml(previewMsg)}</div>
      <div class="modal-actions">
        <button id="btnGoAdminFromModal" class="btn btn-primary" type="button">Ver en Panel Dueño</button>
        <button id="btnGoMineFromModal" class="btn btn-secondary" type="button">Ver en Mis turnos</button>
        <button id="btnCopyWaMsg" class="btn btn-secondary" type="button">Copiar mensaje</button>
      </div>
    `
  );

  document.getElementById('btnGoAdminFromModal').addEventListener('click', () => {
    closeModal();
    ctx.switchView('admin');
  });

  document.getElementById('btnGoMineFromModal').addEventListener('click', () => {
    openMyBookingsModal(ctx);
  });

  document.getElementById('btnCopyWaMsg').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(previewMsg);
      showToast('Mensaje copiado.');
    } catch {
      showToast('No se pudo copiar automáticamente.', 'error');
    }
  });
}

function openMyBookingsModal(ctx, phoneFilter = '') {
  const state = ctx.getState();
  const cleanFilter = phoneFilter.replace(/\D/g, '');

  const list = state.appointments
    .filter((a) => {
      if (cleanFilter.length >= 4) {
        return a.clientPhone.replace(/\D/g, '').includes(cleanFilter);
      }
      return state.myBookingIds.includes(a.id);
    })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const html = `
    <p class="muted small mb-12">Consultá tus reservas guardadas en este celular o buscá por número de teléfono.</p>
    <div class="my-search-row">
      <input id="myBookingPhoneSearch" type="tel" placeholder="Buscar por teléfono (ej: 3794...)" value="${escapeHtml(phoneFilter)}" />
      <button id="btnSearchMyBookings" class="btn btn-secondary btn-sm" type="button">Buscar</button>
    </div>
    <div class="highlight-modal-grid">
      ${
        list.length > 0
          ? list
              .map(
                (a) => `
                  <div class="my-booking-card status-${escapeHtml(a.status)}">
                    <div class="appt-top">
                      <strong>${escapeHtml(a.serviceName)}</strong>
                      <span class="status-badge badge-${escapeHtml(a.status)}">${STATUS_LABELS[a.status] || a.status}</span>
                    </div>
                    <div class="small muted">${formatDateLabel(a.date)} · ${escapeHtml(a.time)} hs · ${escapeHtml(a.barberName)}</div>
                    <div class="small"><strong>${formatARS(a.price)}</strong> · ${escapeHtml(a.clientName)}</div>
                    ${
                      a.status === 'confirmado'
                        ? `<div class="mt-4"><button class="btn btn-danger btn-sm" type="button" data-cancel-own="${escapeHtml(a.id)}">Cancelar turno</button></div>`
                        : ''
                    }
                  </div>
                `
              )
              .join('')
          : '<div class="empty-state">Todavía no hay turnos registrados acá. Cuando reserves uno aparece al instante.</div>'
      }
    </div>
  `;

  openModal('Mis turnos', html);

  document.getElementById('btnSearchMyBookings').addEventListener('click', () => {
    const val = document.getElementById('myBookingPhoneSearch').value;
    openMyBookingsModal(ctx, val);
  });

  document.querySelectorAll('[data-cancel-own]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.updateAppointmentStatus(btn.dataset.cancelOwn, 'cancelado');
      showToast('Turno cancelado. El horario volvió a quedar libre.');
      openMyBookingsModal(ctx, phoneFilter);
    });
  });
}

export function renderClientView(ctx) {
  const state = ctx.getState();
  renderHeaderStatus(state);
  renderStepHeader();

  const body = document.getElementById('wizardStepBody');
  const service = getSelectedService(state.services);

  if (!service) {
    body.innerHTML = '<div class="empty-state">No hay servicios activos por el momento.</div>';
    renderBottomBar(ctx);
    return;
  }

  if (wizard.step === 1) renderStep1(ctx, body, state);
  else if (wizard.step === 2) renderStep2(ctx, body, service);
  else if (wizard.step === 3) renderStep3(ctx, body, state, service);
  else renderStep4(ctx, body, service);

  renderBottomBar(ctx);
}