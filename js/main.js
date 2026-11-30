/* ============================================================
   Tiheya One: основной скрипт
   ============================================================ */

'use strict';

/* ── NAV ──────────────────────────────────────────────────── */
function initNav() {
  const nav    = document.getElementById('nav');
  const burger = document.getElementById('navBurger');
  const links  = document.getElementById('navLinks');

  // Sticky + blur on scroll
  const onScroll = () => {
    nav.classList.toggle('nav--scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenu = open => {
    links.classList.toggle('is-open', open);
    burger.classList.toggle('is-active', open);
    burger.setAttribute('aria-expanded', String(open));
  };

  burger.addEventListener('click', () => setMenu(!links.classList.contains('is-open')));
  links.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!nav.contains(e.target)) setMenu(false); });
}

/* ── REVEAL ON SCROLL ─────────────────────────────────────── */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach(el => observer.observe(el));
}

/* ── ANIMATED COUNTERS ────────────────────────────────────── */
function initCounters() {
  const nums = document.querySelectorAll('[data-target]');
  if (!nums.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ease = t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

  const animate = (el, target, duration = 1800) => {
    const start = performance.now();
    const update = now => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      el.textContent  = Math.round(ease(progress) * target).toLocaleString('ru');
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  };

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el     = entry.target;
          const target = parseInt(el.dataset.target, 10);
          animate(el, target);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  nums.forEach(n => observer.observe(n));
}

/* ── PHONE MASK ───────────────────────────────────────────── */
function formatPhone(value) {
  let d = value.replace(/\D/g, '');
  if (d.startsWith('8')) d = '7' + d.slice(1);
  if (d && !d.startsWith('7')) d = '7' + d;
  d = d.slice(0, 11);

  // Разделитель появляется только вместе со следующей цифрой, иначе его нельзя стереть
  let out = d ? '+7' : '';
  if (d.length > 1) out += ' (' + d.slice(1, 4);
  if (d.length > 4) out += ') ' + d.slice(4, 7);
  if (d.length > 7) out += '-' + d.slice(7, 9);
  if (d.length > 9) out += '-' + d.slice(9, 11);
  return out;
}

function initPhoneMask() {
  const input = document.getElementById('phone');
  if (!input) return;
  input.addEventListener('input', () => { input.value = formatPhone(input.value); });
}

/* ── FORM VALIDATION ─────────────────────────────────────── */
function initForm() {
  const form       = document.getElementById('orderForm');
  const success    = document.getElementById('formSuccess');
  const submitBtn  = document.getElementById('submitBtn');
  if (!form) return;

  const rules = {
    name:  el => (el.value.trim().length < 2 ? 'Введите имя, минимум 2 символа' : ''),
    phone: el => (el.value.replace(/\D/g, '').length < 11 ? 'Введите номер полностью' : ''),
    email: el => (el.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()) ? 'Проверьте адрес почты' : ''),
    agree: el => (el.checked ? '' : 'Отметьте, что это демо'),
  };

  const validateField = id => {
    const el  = document.getElementById(id);
    const msg = rules[id](el);
    document.getElementById(id + 'Error').textContent = msg;
    el.classList.toggle('is-error', !!msg);
    el.setAttribute('aria-invalid', String(!!msg));
    return !msg;
  };

  // Проверяем только то поле, с которым работает человек
  Object.keys(rules).forEach(id => {
    const el = document.getElementById(id);
    el.addEventListener('blur', () => { if (el.value && el.type !== 'checkbox') validateField(id); });
    el.addEventListener('input', () => { if (el.classList.contains('is-error')) validateField(id); });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const invalid = Object.keys(rules).filter(id => !validateField(id));
    if (invalid.length) {
      document.getElementById(invalid[0]).focus();
      return;
    }

    // Loading state
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    // Демо: запрос не отправляется. На настоящем сайте здесь нужен fetch() и обработка ошибок
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Show success
    form.hidden    = true;
    success.hidden = false;
    success.focus({ preventScroll: true });

    submitBtn.classList.remove('is-loading');
    submitBtn.disabled = false;
  });
}

/* ── ACTIVE NAV LINK HIGHLIGHT ───────────────────────────── */
function initActiveSection() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__links a[href^="#"]');
  if (!sections.length || !navLinks.length) return;

  const navH = parseInt(getComputedStyle(document.documentElement)
    .getPropertyValue('--nav-h')) || 72;

  const setActive = () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - navH - 60) {
        current = sec.id;
      }
    });
    navLinks.forEach(a => {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });
  };

  window.addEventListener('scroll', setActive, { passive: true });
  setActive();
}

/* ── INIT ────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initReveal();
  initCounters();
  initPhoneMask();
  initForm();
  initActiveSection();
});
