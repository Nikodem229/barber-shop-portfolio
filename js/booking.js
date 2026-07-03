const SERVICES = [
  { id: 'strzyzenie', name: 'Strzyżenie', price: 80, duration: '~45 min' },
  { id: 'broda', name: 'Broda', price: 60, duration: '~30 min' },
  { id: 'combo', name: 'Combo', price: 120, duration: '~75 min' },
];

const BARBERS = [
  { id: 'any', name: 'Dowolny dostępny', role: 'Automatyczny wybór', image: null },
  { id: 'marek', name: 'Marek Nowak', role: 'Master Barber', image: IMAGES.barberAvatar().marek },
  { id: 'kamil', name: 'Kamil Wiśniewski', role: 'Barber', image: IMAGES.barberAvatar().kamil },
  { id: 'piotr', name: 'Piotr Kowalski', role: 'Junior Barber', image: IMAGES.barberAvatar().piotr },
];

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
  '18:00', '18:30', '19:00', '19:30',
];

const DAY_NAMES = ['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So'];
const MONTH_NAMES = ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'];

function toLocalDateISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseLocalDateISO(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

const bookingState = {
  step: 1,
  service: null,
  barber: 'any',
  date: null,
  time: null,
  name: '',
  phone: '',
  email: '',
  note: '',
};

let modalEl;
let lastFocusedEl;

function initBooking() {
  modalEl = document.getElementById('booking-modal');
  if (!modalEl) return;

  renderServices();
  renderBarbers();
  renderDates();
  bindTriggers();
  bindModalControls();
  bindNavigation();
  bindFormInputs();
}

function bindTriggers() {
  document.querySelectorAll('[data-booking-open]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      const mobileMenu = document.getElementById('mobile-menu');
      if (mobileMenu && !mobileMenu.classList.contains('hidden')) {
        mobileMenu.classList.add('hidden');
        document.getElementById('icon-open')?.classList.remove('hidden');
        document.getElementById('icon-close')?.classList.add('hidden');
        document.getElementById('menu-btn')?.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
      const service = trigger.dataset.bookingService;
      openBooking(service || null);
    });
  });
}

function bindModalControls() {
  modalEl.querySelector('.booking-backdrop').addEventListener('click', closeBooking);
  modalEl.querySelector('.booking-close').addEventListener('click', closeBooking);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl.classList.contains('is-open')) {
      closeBooking();
    }
  });
}

function bindNavigation() {
  document.getElementById('booking-next').addEventListener('click', goNext);
  document.getElementById('booking-back').addEventListener('click', goBack);
  document.getElementById('booking-submit').addEventListener('click', submitBooking);
  document.getElementById('booking-done').addEventListener('click', () => {
    closeBooking();
    resetBooking();
  });
}

function bindFormInputs() {
  ['booking-name', 'booking-phone', 'booking-email', 'booking-note'].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      const key = id.replace('booking-', '');
      bookingState[key] = el.value.trim();
      clearFieldError(id);
    });
  });
}

function openBooking(prefillService = null) {
  resetBooking();

  if (prefillService) {
    bookingState.service = prefillService;
    renderServices();
  }

  lastFocusedEl = document.activeElement;
  modalEl.classList.add('is-open');
  modalEl.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  updateUI();
  modalEl.querySelector('.booking-close')?.focus();
}

function closeBooking() {
  modalEl.classList.remove('is-open');
  modalEl.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (bookingState.step === 'success') {
    resetBooking();
  }
  lastFocusedEl?.focus();
}

function resetBooking() {
  Object.assign(bookingState, {
    step: 1,
    service: null,
    barber: 'any',
    date: null,
    time: null,
    name: '',
    phone: '',
    email: '',
    note: '',
  });

  ['booking-name', 'booking-phone', 'booking-email', 'booking-note'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
    clearFieldError(id);
  });

  document.getElementById('booking-step-error')?.classList.remove('is-visible');
  document.getElementById('booking-panel-loading')?.classList.remove('is-active');
  document.getElementById('booking-panel-success')?.classList.remove('is-active');

  renderServices();
  renderBarbers();
  renderDates();
  updateUI();
}

function goNext() {
  if (!validateStep(bookingState.step)) return;

  if (bookingState.step === 3) {
    renderSummary();
  }

  bookingState.step += 1;
  updateUI();
}

function goBack() {
  if (bookingState.step <= 1) return;
  bookingState.step -= 1;
  updateUI();
}

function validateStep(step) {
  if (step === 1) {
    if (!bookingState.service) {
      showStepError('Wybierz usługę');
      return false;
    }
    return true;
  }

  if (step === 2) {
    if (!bookingState.date) {
      showStepError('Wybierz datę wizyty');
      return false;
    }
    if (!bookingState.time) {
      showStepError('Wybierz godzinę wizyty');
      return false;
    }
    return true;
  }

  if (step === 3) {
    let valid = true;
    const name = document.getElementById('booking-name');
    const phone = document.getElementById('booking-phone');
    const email = document.getElementById('booking-email');

    bookingState.name = name.value.trim();
    bookingState.phone = phone.value.trim();
    bookingState.email = email.value.trim();
    bookingState.note = document.getElementById('booking-note').value.trim();

    if (bookingState.name.length < 2) {
      setFieldError('booking-name', 'Podaj imię i nazwisko');
      valid = false;
    }
    if (!/^[\d\s+()-]{9,}$/.test(bookingState.phone)) {
      setFieldError('booking-phone', 'Podaj prawidłowy numer telefonu');
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(bookingState.email)) {
      setFieldError('booking-email', 'Podaj prawidłowy adres e-mail');
      valid = false;
    }
    return valid;
  }

  return true;
}

function showStepError(msg) {
  const el = document.getElementById('booking-step-error');
  el.textContent = msg;
  el.classList.add('is-visible');
  setTimeout(() => el.classList.remove('is-visible'), 3000);
}

function setFieldError(fieldId, msg) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}-error`);
  input?.classList.add('is-invalid');
  if (error) {
    error.textContent = msg;
    error.classList.add('is-visible');
  }
}

function clearFieldError(fieldId) {
  const input = document.getElementById(fieldId);
  const error = document.getElementById(`${fieldId}-error`);
  input?.classList.remove('is-invalid');
  error?.classList.remove('is-visible');
}

function updateUI() {
  const step = bookingState.step;

  document.querySelectorAll('.booking-panel').forEach((panel) => {
    const panelStep = panel.dataset.step;
    const isNumericStep = !Number.isNaN(parseInt(panelStep, 10));
    panel.classList.toggle('is-active', isNumericStep && parseInt(panelStep, 10) === step);
  });

  if (typeof step === 'number') {
    document.querySelectorAll('.booking-step-indicator').forEach((ind, i) => {
      ind.classList.toggle('is-done', i < step - 1);
      ind.classList.toggle('is-active', i === step - 1);
    });
  }

  const titles = ['Wybierz usługę', 'Wybierz termin', 'Twoje dane', 'Potwierdzenie'];
  const titleEl = document.getElementById('booking-title');
  if (titleEl) {
    titleEl.textContent = typeof step === 'number' ? titles[step - 1] : 'Rezerwacja';
  }

  const footer = document.getElementById('booking-footer');
  const backBtn = document.getElementById('booking-back');
  const nextBtn = document.getElementById('booking-next');
  const submitBtn = document.getElementById('booking-submit');
  const doneBtn = document.getElementById('booking-done');

  footer?.classList.remove('hidden');
  backBtn?.classList.toggle('invisible', typeof step !== 'number' || step <= 1);
  nextBtn?.classList.toggle('hidden', typeof step !== 'number' || step >= 4);
  submitBtn?.classList.toggle('hidden', step !== 4);
  doneBtn?.classList.add('hidden');

  if (step === 2 && bookingState.date) {
    renderTimes();
  }
}

function renderServices() {
  const container = document.getElementById('booking-services');
  container.innerHTML = SERVICES.map((s) => `
    <button type="button" class="booking-option mb-3 ${bookingState.service === s.id ? 'is-selected' : ''}"
            data-service="${s.id}" aria-pressed="${bookingState.service === s.id}">
      <div class="flex items-center gap-4">
        <div class="booking-option-check" aria-hidden="true">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
        </div>
        <div>
          <p class="text-white font-medium">${s.name}</p>
          <p class="text-muted text-xs mt-0.5">${s.duration}</p>
        </div>
      </div>
      <span class="font-serif text-xl text-gold">${s.price} zł</span>
    </button>
  `).join('');

  container.querySelectorAll('[data-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingState.service = btn.dataset.service;
      container.querySelectorAll('[data-service]').forEach((b) => {
        b.classList.toggle('is-selected', b === btn);
        b.setAttribute('aria-pressed', b === btn);
      });
      bookingState.time = null;
    });
  });
}

function renderBarbers() {
  const container = document.getElementById('booking-barbers');
  container.innerHTML = BARBERS.map((b) => `
    <button type="button" class="booking-option mb-2 ${bookingState.barber === b.id ? 'is-selected' : ''}"
            data-barber="${b.id}" aria-pressed="${bookingState.barber === b.id}">
      <div class="flex items-center gap-3 flex-1 min-w-0">
        ${b.image
          ? `<div class="booking-avatar"><img src="${b.image}" alt="" width="40" height="40" loading="lazy" /></div>`
          : `<div class="booking-avatar booking-avatar--any" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
            </div>`
        }
        <div class="min-w-0">
          <p class="text-white font-medium text-sm">${b.name}</p>
          <p class="text-muted text-xs mt-0.5">${b.role}</p>
        </div>
      </div>
      <div class="booking-option-check flex-shrink-0" aria-hidden="true">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
      </div>
    </button>
  `).join('');

  container.querySelectorAll('[data-barber]').forEach((btn) => {
    btn.addEventListener('click', () => selectBarber(btn.dataset.barber, btn));
  });
}

function selectBarber(id, activeBtn = null) {
  bookingState.barber = id;
  document.querySelectorAll('[data-barber]').forEach((btn) => {
    const selected = activeBtn ? btn === activeBtn : btn.dataset.barber === id;
    btn.classList.toggle('is-selected', selected);
    btn.setAttribute('aria-pressed', selected);
  });
  if (bookingState.date) {
    bookingState.time = null;
    renderTimes();
  }
}

function renderDates() {
  const container = document.getElementById('booking-dates');
  const dates = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 1; i <= 21; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    if (d.getDay() === 0) continue;
    dates.push(d);
  }

  container.innerHTML = dates.map((d) => {
    const iso = toLocalDateISO(d);
    const isSelected = bookingState.date === iso;
    return `
      <button type="button" class="booking-date ${isSelected ? 'is-selected' : ''}"
              data-date="${iso}" aria-pressed="${isSelected}">
        <div class="booking-date-day">${DAY_NAMES[d.getDay()]}</div>
        <div class="booking-date-num">${d.getDate()}</div>
        <div class="booking-date-month">${MONTH_NAMES[d.getMonth()]}</div>
      </button>
    `;
  }).join('');

  container.querySelectorAll('[data-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingState.date = btn.dataset.date;
      bookingState.time = null;
      container.querySelectorAll('[data-date]').forEach((b) => {
        b.classList.toggle('is-selected', b === btn);
        b.setAttribute('aria-pressed', b === btn);
      });
      renderTimes();
    });
  });

  if (!bookingState.date && dates.length) {
    const first = container.querySelector('[data-date]');
    first?.click();
  }
}

function getUnavailableSlots(dateStr, barberId) {
  const seed = dateStr.split('-').join('') + barberId;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }

  const unavailable = new Set();
  const count = 5 + (Math.abs(hash) % 4);
  for (let i = 0; i < count; i++) {
    const idx = Math.abs((hash * (i + 1)) % TIME_SLOTS.length);
    unavailable.add(TIME_SLOTS[idx]);
  }
  return unavailable;
}

function renderTimes() {
  const container = document.getElementById('booking-times');
  if (!bookingState.date) {
    container.innerHTML = '<p class="text-muted text-sm col-span-full">Najpierw wybierz datę</p>';
    return;
  }

  const unavailable = getUnavailableSlots(bookingState.date, bookingState.barber);

  container.innerHTML = TIME_SLOTS.map((time) => {
    const isTaken = unavailable.has(time);
    const isSelected = bookingState.time === time;
    return `
      <button type="button" class="booking-time ${isSelected ? 'is-selected' : ''}"
              data-time="${time}" ${isTaken ? 'disabled' : ''}
              aria-pressed="${isSelected}">
        ${time}
      </button>
    `;
  }).join('');

  container.querySelectorAll('[data-time]:not(:disabled)').forEach((btn) => {
    btn.addEventListener('click', () => {
      bookingState.time = btn.dataset.time;
      container.querySelectorAll('[data-time]').forEach((b) => {
        b.classList.toggle('is-selected', b === btn);
        b.setAttribute('aria-pressed', b === btn);
      });
    });
  });
}

function renderSummary() {
  const service = SERVICES.find((s) => s.id === bookingState.service);
  const barber = BARBERS.find((b) => b.id === bookingState.barber);
  const dateObj = parseLocalDateISO(bookingState.date);

  const dateFormatted = dateObj.toLocaleDateString('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  document.getElementById('booking-summary').innerHTML = `
    <div class="booking-summary-row">
      <span class="booking-summary-label">Usługa</span>
      <span>${service?.name || '—'}</span>
    </div>
    <div class="booking-summary-row">
      <span class="booking-summary-label">Barber</span>
      <span>${barber?.name || '—'}</span>
    </div>
    <div class="booking-summary-row">
      <span class="booking-summary-label">Data</span>
      <span class="capitalize">${dateFormatted}</span>
    </div>
    <div class="booking-summary-row">
      <span class="booking-summary-label">Godzina</span>
      <span>${bookingState.time}</span>
    </div>
    <div class="booking-summary-row">
      <span class="booking-summary-label">Klient</span>
      <span>${bookingState.name}</span>
    </div>
    <div class="booking-summary-row">
      <span class="booking-summary-label">Kontakt</span>
      <span class="text-right text-sm">${bookingState.phone}<br>${bookingState.email}</span>
    </div>
    ${bookingState.note ? `
    <div class="booking-summary-row">
      <span class="booking-summary-label">Uwagi</span>
      <span class="text-right text-sm max-w-[200px]">${bookingState.note}</span>
    </div>` : ''}
    <div class="booking-summary-total">
      <span class="font-serif text-lg">Razem</span>
      <span class="font-serif text-2xl text-gold">${service?.price || 0} zł</span>
    </div>
  `;
}

function submitBooking() {
  document.querySelectorAll('.booking-panel').forEach((p) => p.classList.remove('is-active'));
  document.getElementById('booking-panel-loading').classList.add('is-active');
  document.getElementById('booking-back')?.classList.add('invisible');
  document.getElementById('booking-next')?.classList.add('hidden');
  document.getElementById('booking-submit')?.classList.add('hidden');
  bookingState.step = 'loading';

  const code = `BC-${Math.floor(1000 + Math.random() * 9000)}`;

  setTimeout(() => {
    document.getElementById('booking-panel-loading').classList.remove('is-active');
    document.getElementById('booking-panel-success').classList.add('is-active');
    document.getElementById('booking-confirmation-code').textContent = code;
    document.getElementById('booking-success-details').textContent =
      `${SERVICES.find((s) => s.id === bookingState.service)?.name} · ${bookingState.time}`;
    document.getElementById('booking-done')?.classList.remove('hidden');
    document.getElementById('booking-title').textContent = 'Gotowe!';
    bookingState.step = 'success';
  }, 1800);
}
