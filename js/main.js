/* ============================================================
   AutoFix Pro: scripts voor menu, formulier, veelgestelde vragen
   ============================================================ */

'use strict';

/* ===== NAVBAR: actieve link ===== */
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('section[id]');

function updateActiveLink() {
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
  });
  navLinks.forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
  });
}

/* ===== MOBIEL MENU ===== */
const navToggle    = document.getElementById('navToggle');
const navLinksList = document.getElementById('navLinks');

function closeMenu() {
  navLinksList.classList.remove('open');
  navToggle.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  navToggle.setAttribute('aria-label', 'Menu openen');
}

navToggle.addEventListener('click', () => {
  const isOpen = navLinksList.classList.toggle('open');
  navToggle.classList.toggle('open', isOpen);
  navToggle.setAttribute('aria-label', isOpen ? 'Menu sluiten' : 'Menu openen');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

document.querySelectorAll('#navLinks a').forEach(link => link.addEventListener('click', closeMenu));

document.addEventListener('click', (e) => {
  if (navLinksList.classList.contains('open') &&
      !navLinksList.contains(e.target) &&
      !navToggle.contains(e.target)) {
    closeMenu();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenu();
});

/* ===== ANKERLINKS ===== */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const id = anchor.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ===== VEELGESTELDE VRAGEN ===== */
document.querySelectorAll('.faq-item__question').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const wasOpen = item.classList.contains('open');

    document.querySelectorAll('.faq-item').forEach(i => {
      i.classList.remove('open');
      i.querySelector('.faq-item__question').setAttribute('aria-expanded', 'false');
    });

    if (!wasOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  });
});

/* ===== FORMULIER ===== */
const form      = document.getElementById('appointmentForm');
const successEl = document.getElementById('formSuccess');
const submitBtn = document.getElementById('submitBtn');

function showError(fieldId, msg) {
  const el = document.getElementById(`${fieldId}-error`);
  if (el) el.textContent = msg;
  const input = document.getElementById(fieldId);
  if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone) {
  return /^[\d\s\-+()]{8,}$/.test(phone.trim());
}

if (form) {
  form.querySelector('#naam').addEventListener('blur', () => {
    showError('naam', form.naam.value.trim().length < 2 ? 'Vul uw naam in.' : '');
  });
  form.querySelector('#telefoon').addEventListener('blur', () => {
    showError('telefoon', !validatePhone(form.telefoon.value) ? 'Vul een geldig telefoonnummer in.' : '');
  });
  form.querySelector('#email').addEventListener('blur', () => {
    showError('email', !validateEmail(form.email.value.trim()) ? 'Vul een geldig e-mailadres in.' : '');
  });
  form.querySelector('#dienst').addEventListener('change', () => showError('dienst', ''));

  form.querySelector('#kenteken').addEventListener('input', function () {
    this.value = this.value.toUpperCase().replace(/[^A-Z0-9\-]/g, '');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;

    if (form.naam.value.trim().length < 2) { showError('naam', 'Vul uw naam in.'); valid = false; } else showError('naam', '');
    if (!validatePhone(form.telefoon.value)) { showError('telefoon', 'Vul een geldig telefoonnummer in.'); valid = false; } else showError('telefoon', '');
    if (!validateEmail(form.email.value.trim())) { showError('email', 'Vul een geldig e-mailadres in.'); valid = false; } else showError('email', '');
    if (!form.dienst.value) { showError('dienst', 'Kies een dienst.'); valid = false; } else showError('dienst', '');
    if (!form.akkoord.checked) { showError('akkoord', 'U moet akkoord gaan met de voorwaarden.'); valid = false; } else showError('akkoord', '');

    if (!valid) {
      const firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
      return;
    }

    // Demo: er wordt niets verstuurd
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Bezig met versturen';

    await new Promise(resolve => setTimeout(resolve, 1000));

    form.querySelectorAll('.form-row, .form-group--full, #submitBtn').forEach(el => { el.style.display = 'none'; });
    successEl.style.display = 'block';
    successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

/* ===== NAAR BOVEN ===== */
const scrollTopBtn = document.getElementById('scrollTop');

function updateScrollTop() {
  scrollTopBtn.classList.toggle('visible', window.scrollY > 600);
}

scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

window.addEventListener('scroll', () => {
  updateActiveLink();
  updateScrollTop();
}, { passive: true });

/* ===== DATUM: vanaf morgen, tot 60 dagen vooruit ===== */
const datumInput = document.getElementById('datum');
if (datumInput) {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 60);
  datumInput.min = tomorrow.toISOString().split('T')[0];
  datumInput.max = maxDate.toISOString().split('T')[0];
}

/* ===== COOKIEBANNER ===== */
const cookieBanner  = document.getElementById('cookieBanner');
const cookieAccept  = document.getElementById('cookieAccept');
const cookieDecline = document.getElementById('cookieDecline');

function readChoice() {
  try { return localStorage.getItem('afp_cookie'); } catch (e) { return null; }
}
function saveChoice(value) {
  try { localStorage.setItem('afp_cookie', value); } catch (e) { /* geen opslag beschikbaar */ }
}
function hideCookie() {
  cookieBanner.classList.remove('visible');
  setTimeout(() => cookieBanner.remove(), 300);
}

if (!readChoice()) {
  setTimeout(() => cookieBanner.classList.add('visible'), 1200);
}
cookieAccept.addEventListener('click', () => { saveChoice('accepted'); hideCookie(); });
cookieDecline.addEventListener('click', () => { saveChoice('declined'); hideCookie(); });

/* ===== MOBIELE KNOPPENBALK: verbergen bij het formulier ===== */
const mobileCta = document.getElementById('mobileCta');
const apptSection = document.getElementById('afspraak');

if (mobileCta && apptSection) {
  new IntersectionObserver(entries => {
    entries.forEach(e => {
      mobileCta.style.visibility = e.isIntersecting ? 'hidden' : 'visible';
    });
  }, { threshold: 0.3 }).observe(apptSection);
}

updateActiveLink();
updateScrollTop();
