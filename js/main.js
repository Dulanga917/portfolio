/* =========================================
   Portfolio — main.js
   Dulanga Aththanayake
   Plain vanilla JS (no build step)
   ========================================= */

(function () {
  'use strict';

  /* ---------- DOM helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Theme toggle (persists in localStorage) ---------- */
  const THEME_KEY = 'portfolio-theme';
  const root = document.documentElement;
  const themeToggle = $('#theme-toggle');

  function getPreferredTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    // Dark is the designed default; only override when the visitor has chosen before.
    if (saved === 'light' || saved === 'dark') return saved;
    return 'dark';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      themeToggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    }
  }

  applyTheme(getPreferredTheme());

  themeToggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  /* ---------- Mobile nav ---------- */
  const hamburger = $('#hamburger');
  const navMenu = $('#nav-menu');
  const navLinks = $$('.nav-link');

  function closeMenu() {
    hamburger?.classList.remove('active');
    navMenu?.classList.remove('active');
    hamburger?.setAttribute('aria-expanded', 'false');
  }

  hamburger?.addEventListener('click', () => {
    const open = navMenu?.classList.toggle('active');
    hamburger.classList.toggle('active', open);
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  navLinks.forEach((link) => link.addEventListener('click', closeMenu));

  /* ---------- Sticky navbar + active section ---------- */
  const navbar = $('#navbar');
  const sections = $$('section[id]');

  function onScroll() {
    const y = window.scrollY;
    navbar?.classList.toggle('scrolled', y > 40);

    sections.forEach((section) => {
      const top = section.offsetTop - 120;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      const link = $(`.nav-link[href="#${id}"]`);
      if (!link) return;
      const active = y >= top && y < top + height;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    const backTop = $('#back-to-top');
    backTop?.classList.toggle('visible', y > 400);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Smooth scroll with offset ---------- */
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = $(href);
      if (!target) return;
      e.preventDefault();
      const offset = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offset, behavior: 'smooth' });
    });
  });

  /* ---------- Typing effect (hero) ---------- */
  const typingEl = $('#typing-text');
  const phrases = [
    'Full-Stack & Mobile Developer',
    'IT Undergraduate',
    'Building real-world systems',
    'AI-curious engineer'
  ];

  if (typingEl) {
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let speed = 90;

    function tick() {
      const phrase = phrases[phraseIndex];
      if (deleting) {
        typingEl.textContent = phrase.slice(0, charIndex - 1);
        charIndex -= 1;
        speed = 40;
      } else {
        typingEl.textContent = phrase.slice(0, charIndex + 1);
        charIndex += 1;
        speed = 90;
      }

      if (!deleting && charIndex === phrase.length) {
        deleting = true;
        speed = 1600;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        speed = 400;
      }
      setTimeout(tick, speed);
    }

    setTimeout(tick, 600);
  }

  /* ---------- Scroll reveal (IntersectionObserver) ---------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Project filter ---------- */
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });

      projectCards.forEach((card) => {
        const category = card.dataset.category || '';
        const match = filter === 'all' || category.split(' ').includes(filter);
        card.hidden = !match;
        card.classList.toggle('filtered-out', !match);
      });
    });
  });

  /* ---------- Project modal ---------- */
  const modal = $('#project-modal');
  const modalImg = $('#modal-img');
  const modalTitle = $('#modal-title');
  const modalDesc = $('#modal-desc');
  const modalTags = $('#modal-tags');
  const modalLive = $('#modal-live');
  const modalGithub = $('#modal-github');
  const modalClose = $('#modal-close');

  function openModal(card) {
    if (!modal) return;
    const title = card.dataset.title || '';
    const desc = card.dataset.details || card.dataset.description || '';
    const tags = (card.dataset.tags || '').split(',').map((t) => t.trim()).filter(Boolean);
    const image = card.dataset.image || '';
    const live = card.dataset.live || '';
    const github = card.dataset.github || '';

    if (modalImg) {
      modalImg.src = image;
      modalImg.alt = `${title} screenshot`;
    }
    if (modalTitle) modalTitle.textContent = title;
    if (modalDesc) modalDesc.textContent = desc;
    if (modalTags) {
      modalTags.innerHTML = tags.map((t) => `<span class="tag">${t}</span>`).join('');
    }
    if (modalLive) {
      const hasLive = Boolean(live && live !== '#');
      modalLive.href = hasLive ? live : '#';
      modalLive.hidden = !hasLive;
      modalLive.style.display = hasLive ? '' : 'none';
      modalLive.setAttribute('aria-hidden', hasLive ? 'false' : 'true');
    }
    if (modalGithub) {
      const hasGithub = Boolean(github && github !== '#');
      modalGithub.href = hasGithub ? github : '#';
      modalGithub.hidden = !hasGithub;
      modalGithub.style.display = hasGithub ? '' : 'none';
      modalGithub.setAttribute('aria-hidden', hasGithub ? 'false' : 'true');
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose?.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  projectCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      openModal(card);
    });
    card.querySelector('.project-details-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openModal(card);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card);
      }
    });
  });

  modalClose?.addEventListener('click', closeModal);
  modal?.querySelector('.modal-backdrop')?.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal?.classList.contains('open')) closeModal();
  });

  /* ---------- Contact form (Formspree) ----------
     TODO: Replace FORMSPREE_ENDPOINT below with your Formspree form ID,
     e.g. https://formspree.io/f/xxxxxxxx
     Or swap to EmailJS and put your public key / service / template IDs here.
  --------------------------------------------- */
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/TODO_REPLACE_ME';
  const contactForm = $('#contact-form');
  const formStatus = $('#form-status');

  function setStatus(message, type) {
    if (!formStatus) return;
    formStatus.textContent = message;
    formStatus.className = `form-status ${type || ''}`.trim();
  }

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    if (!data.get('name') || !data.get('email') || !data.get('message')) {
      setStatus('Please fill in all required fields.', 'error');
      return;
    }

    if (FORMSPREE_ENDPOINT.includes('TODO_REPLACE_ME')) {
      setStatus(
        'Form endpoint not configured yet. Email me at amsdulanga@gmail.com or use WhatsApp / LinkedIn.',
        'error'
      );
      return;
    }

    setStatus('Sending…', '');
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        setStatus('Thanks! Your message was sent.', 'success');
        form.reset();
      } else {
        setStatus('Something went wrong. Please try again or email me directly.', 'error');
      }
    } catch (err) {
      setStatus('Network error. Please try again later.', 'error');
    }
  });

  /* ---------- Footer year ---------- */
  const yearEl = $('#footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Back to top ---------- */
  $('#back-to-top')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Profile image fallback ---------- */
  const profileImg = $('#profile-img');
  profileImg?.addEventListener('error', function () {
    this.src =
      'data:image/svg+xml,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3b82f6"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient></defs><rect width="400" height="400" fill="#0b1220"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="96" fill="url(#g)">DA</text></svg>'
      );
  });
})();
