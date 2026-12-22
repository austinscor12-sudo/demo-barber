import { BUSINESS_CONFIG, INITIAL_BARBERS } from './config.js';
import {
  buildWhatsAppReminderText,
  escapeHtml,
  formatARS,
  formatDateLabel,
  generateId,
  getDaySlots,
  toLocalIso
} from './state.js';
import { openModal, showToast } from './ui.js';

const STATUS_LABELS = {
  confirmado: 'Confirmado',
  atendido: 'Atendido',
  no_asistio: 'No asistió',
  cancelado: 'Cancelado'
};

export function initAdminUI(ctx) {
  const tabs = document.querySelectorAll('#adminTabs .admin-tab-btn');
  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabs.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.admin-panel').forEach((p) => p.classList.remove('active'));
      document.getElementById(`panel-${btn.dataset.tab}`).classList.add('active');
    });
  });

  document.getElementById('filterDate').addEventListener('change', () => renderAppointmentsList(ctx));
  document.getElementById('filterStatus').addEventListener('change', () => renderAppointmentsList(ctx));
  document.getElementById('btnClearFilters').addEventListener('click', () => {
    document.getElementById('filterDate').value = '';
    document.getElementById('filterStatus').value = 'all';
    renderAppointmentsList(ctx);
  });

  document.getElementById('manualBookingForm').addEventListener('submit', (e) => {
    e.preventDefault();
    handleManualBooking(ctx);
  });

  document.getElementById('toggleSeasonalBanner').addEventListener('change', (e) => {
    ctx.updateSettings({ showSeasonalBanner: e.target.checked });
    showToast('Banner actualizado.');
  });

  document.getElementById('toggleForceClosed').addEventListener('change', (e) => {
    ctx.updateSettings({ forceClosed: e.target.checked });
    showToast(e.target.checked ? 'Reservas pausadas hoy.' : 'Reservas reactivadas.');
  });

  document.getElementById('btnAddBlock').addEventListener('click', () => handleAddBlock(ctx));
  document.getElementById('btnAddService').addEventListener('click', () => handleAddService(ctx));
  document.getElementById('btnSaveServices').addEventListener('click', () => handleSaveServices(ctx));
  document.getElementById('btnResetDemo').addEventListener('click', () => {
    ctx.resetDemo();
    showToast('Demo restablecida con fotos y datos iniciales.');
  });

  populateStaticSelects();
  renderAdminView(ctx);
}

function populateStaticSelects() {
  const realBarbers = INITIAL_BARBERS.filter((b) => b.id !== 'any');
  const todayIso = toLocalIso(new Date());
  const slots = getDaySlots();

  document.getElementById('manualBarber').innerHTML = realBarbers
    .map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)}</option>`)
    .join('');

  document.getElementById('manualTime').innerHTML = slots
    .map((t) => `<option value="${t}">${t} hs</option>`)
    .join('');

  document.getElementById('manualDate').value = todayIso;

  document.getElementById('blockDate').value = todayIso;
  document.getElementById('blockBarber').innerHTML =
    `<option value="all">Todos los barberos</option>` +
    realBarbers.map((b) => `<option value="${escapeHtml(b.id)}">${escapeHtml(b.name)}</option>`).join('');

  document.getElementById('blockTime').innerHTML =
    `<option value="ALL">Día completo</option>` +
    slots.map((t) => `<option value="${t}">${t} hs</option>`).join('');
}

function renderKPIs(state) {
  const todayIso = toLocalIso(new Date());
  const todayActive = state.appointments.filter(
    (a) => a.date === todayIso && a.status !== 'cancelado' && a.status !== 'no_asistio'
  );
  const todayRevenue = todayActive.reduce((sum, a) => sum + Number(a.price || 0), 0);
  const upcoming = state.appointments.filter((a) => a.date >= todayIso && a.status === 'confirmado');
  const canceled = state.appointments.filter((a) => a.status === 'cancelado' || a.status === 'no_asistio');

  document.getElementById('kpiTodayCount').textContent = String(todayActive.length);
  document.getElementById('kpiTodayRevenue').textContent = formatARS(todayRevenue);
  document.getElementById('kpiUpcomingCount').textContent = String(upcoming.length);
  document.getElementById('kpiCanceledCount').textContent = String(canceled.length);
}

function renderAppointmentsList(ctx) {
  const state = ctx.getState();
  const dateFilter = document.getElementById('filterDate').value;
  const statusFilter = document.getElementById('filterStatus').value;

  const filtered = state.appointments
    .filter((a) => (!dateFilter || a.date === dateFilter) && (statusFilter === 'all' || a.status === statusFilter))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  const container = document.getElementById('adminAppointmentsList');
  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state">No hay turnos para ese filtro.</div>';
    return;
  }

  container.innerHTML = filtered
    .map(
      (a) => `
        <div class="appt-card status-${escapeHtml(a.status)}">
          <div class="appt-top">
            <div>
              <div class="appt-time">${escapeHtml(a.time)} hs</div>
              <div class="appt-date-sub">${formatDateLabel(a.date)}</div>
            </div>
            <span class="status-badge badge-${escapeHtml(a.status)}">${STATUS_LABELS[a.status] || a.status}</span>
          </div>
          <div class="appt-details">
            <span><strong>${escapeHtml(a.clientName)}</strong></span>
            <span>Tel: ${escapeHtml(a.clientPhone)}</span>
            <span>Servicio: <strong>${escapeHtml(a.serviceName)}</strong> (${a.duration} min)</span>
            <span>Barbero: ${escapeHtml(a.barberName)}</span>
            <span>Valor: <strong>${formatARS(a.price)}</strong></span>
            ${a.note ? `<span>Nota: ${escapeHtml(a.note)}</span>` : ''}
          </div>
          <div class="appt-actions">
            ${a.status !== 'atendido' ? `<button class="btn btn-success btn-sm" type="button" data-status-id="${escapeHtml(a.id)}" data-new-status="atendido">Atendido</button>` : ''}
            ${a.status !== 'no_asistio' ? `<button class="btn btn-warning btn-sm" type="button" data-status-id="${escapeHtml(a.id)}" data-new-status="no_asistio">No asistió</button>` : ''}
            ${a.status !== 'cancelado' ? `<button class="btn btn-danger btn-sm" type="button" data-status-id="${escapeHtml(a.id)}" data-new-status="cancelado">Cancelar</button>` : `<button class="btn btn-secondary btn-sm" type="button" data-status-id="${escapeHtml(a.id)}" data-new-status="confirmado">Reactivar</button>`}
            <button class="btn btn-secondary btn-sm" type="button" data-remind-id="${escapeHtml(a.id)}">Recordar WA</button>
          </div>
        </div>
      `
    )
    .join('');

  container.querySelectorAll('[data-status-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.updateAppointmentStatus(btn.dataset.statusId, btn.dataset.newStatus);
      showToast('Estado actualizado.');
    });
  });

  container.querySelectorAll('[data-remind-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const appt = state.appointments.find((x) => x.id === btn.dataset.remindId);
      if (!appt) return;
      const msg = buildWhatsAppReminderText(appt);
      openModal(
        'Recordatorio por WhatsApp',
        `
          <p class="muted small">En modo demo no se abre WhatsApp automáticamente. Podés copiar el texto:</p>
          <div class="wa-preview mt-12">${escapeHtml(msg)}</div>
          <div class="modal-actions">
            <button id="btnCopyReminder" class="btn btn-primary" type="button">Copiar mensaje</button>
          </div>
        `
      );
      document.getElementById('btnCopyReminder').addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(msg);
          showToast('Recordatorio copiado.');
        } catch {
          showToast('No se pudo copiar.', 'error');
        }
      });
    });
  });
}

function handleManualBooking(ctx) {
  const state = ctx.getState();
  const serviceId = document.getElementById('manualService').value;
  const barberId = document.getElementById('manualBarber').value;
  const service = state.services.find((s) => s.id === serviceId);
  const barber = INITIAL_BARBERS.find((b) => b.id === barberId);

  if (!service || !barber) return;

  const appt = {
    id: generateId('turno'),
    clientName: document.getElementById('manualName').value.trim(),
    clientPhone: document.getElementById('manualPhone').value.trim(),
    note: document.getElementById('manualNote').value.trim(),
    serviceId: service.id,
    serviceName: service.name,
    price: service.price,
    duration: service.duration,
    barberId: barber.id,
    barberName: barber.name,
    date: document.getElementById('manualDate').value,
    time: document.getElementById('manualTime').value,
    status: 'confirmado',
    createdAt: Date.now()
  };

  ctx.addAppointment(appt, false);
  document.getElementById('manualBookingForm').reset();
  document.getElementById('manualDate').value = appt.date;
  showToast('Turno manual agendado.');
}

function renderBlockedList(ctx) {
  const state = ctx.getState();
  const list = document.getElementById('blockedSlotsList');
  if (state.blockedSlots.length === 0) {
    list.innerHTML = '<div class="muted small">Sin bloqueos activos.</div>';
    return;
  }

  list.innerHTML = state.blockedSlots
    .map((b) => {
      const barberName =
        b.barberId === 'all'
          ? 'Todos'
          : INITIAL_BARBERS.find((x) => x.id === b.barberId)?.name || b.barberId;
      return `
        <div class="blocked-item">
          <div>
            <strong>${formatDateLabel(b.date)}</strong> · ${b.time === 'ALL' ? 'Día completo' : `${b.time} hs`} · ${escapeHtml(barberName)}
            ${b.reason ? `<span class="muted">(${escapeHtml(b.reason)})</span>` : ''}
          </div>
          <button class="btn btn-danger btn-sm" type="button" data-unblock-id="${escapeHtml(b.id)}">Quitar</button>
        </div>
      `;
    })
    .join('');

  list.querySelectorAll('[data-unblock-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ctx.removeBlockedSlot(btn.dataset.unblockId);
      showToast('Bloqueo eliminado.');
    });
  });
}

function handleAddBlock(ctx) {
  const date = document.getElementById('blockDate').value;
  if (!date) {
    showToast('Elegí una fecha para bloquear.', 'error');
    return;
  }
  ctx.addBlockedSlot({
    id: generateId('blk'),
    date,
    barberId: document.getElementById('blockBarber').value,
    time: document.getElementById('blockTime').value,
    reason: document.getElementById('blockReason').value.trim()
  });
  document.getElementById('blockReason').value = '';
  showToast('Horario bloqueado.');
}

function renderServicesEditor(ctx) {
  const state = ctx.getState();
  document.getElementById('manualService').innerHTML = state.services
    .filter((s) => s.active)
    .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.name)} (${formatARS(s.price)})</option>`)
    .join('');

  const list = document.getElementById('adminServicesList');
  list.innerHTML = state.services
    .map(
      (s, idx) => `
        <div class="admin-service-row" data-svc-idx="${idx}">
          <input class="inline-input" type="text" data-field="name" value="${escapeHtml(s.name)}" aria-label="Nombre del servicio" />
          <input class="inline-input" type="number" data-field="price" value="${Number(s.price)}" min="0" step="500" aria-label="Precio" />
          <input class="inline-input" type="number" data-field="duration" value="${Number(s.duration)}" min="15" step="15" aria-label="Duración en minutos" />
          <div class="admin-service-actions">
            <label class="small muted">
              <input type="checkbox" data-field="active" ${s.active ? 'checked' : ''} /> Activo
            </label>
          </div>
        </div>
      `
    )
    .join('');
}

function handleAddService(ctx) {
  const state = ctx.getState();
  const updated = [
    ...state.services,
    {
      id: generateId('srv'),
      name: 'Nuevo servicio',
      category: 'Hombres',
      duration: 30,
      price: 9000,
      description: 'Editable desde el panel.',
      img: './assets/img/srv-corte.jpg',
      active: true
    }
  ];
  ctx.updateServices(updated);
  showToast('Servicio agregado.');
}

function handleSaveServices(ctx) {
  const current = ctx.getState().services;
  const rows = document.querySelectorAll('#adminServicesList .admin-service-row');
  const updated = current.map((svc, idx) => {
    const row = rows[idx];
    if (!row) return svc;
    return {
      ...svc,
      name: row.querySelector('[data-field="name"]').value.trim() || svc.name,
      price: Math.max(0, Number(row.querySelector('[data-field="price"]').value) || svc.price),
      duration: Math.max(15, Number(row.querySelector('[data-field="duration"]').value) || svc.duration),
      active: row.querySelector('[data-field="active"]').checked
    };
  });
  ctx.updateServices(updated);
  showToast(`Servicios guardados para ${BUSINESS_CONFIG.name}.`);
}

export function renderAdminView(ctx) {
  const state = ctx.getState();
  renderKPIs(state);
  document.getElementById('toggleSeasonalBanner').checked = Boolean(state.settings.showSeasonalBanner);
  document.getElementById('toggleForceClosed').checked = Boolean(state.settings.forceClosed);
  renderAppointmentsList(ctx);
  renderBlockedList(ctx);
  renderServicesEditor(ctx);
}