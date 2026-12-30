/* =========================================================================
   IRIN CHERIAN — PORTFOLIO INTERACTIONS (VANILLA JAVASCRIPT)
   Handles theme toggle, mobile navigation, scroll-triggered reveals,
   active navigation highlighting, reading progress, back-to-top button,
   subtle hero art parallax, email copy feedback, and project details modal.
   ========================================================================= */

(function () {
  'use strict';

  /* -----------------------------------------------------------------------
     1. PROJECT DETAILS DATA
     ----------------------------------------------------------------------- */
  const PROJECTS = {
    cricket: {
      number: 'PROJECT 01',
      status: 'Database System',
      title: 'Cricket Management System',
      description:
        'A database-driven cricket management system designed to organize teams, players, matches and player statistics.',
      highlights: [
        'Structured relational schema linking teams, players, matches, and statistical records.',
        'Python-driven operations for managing entries and retrieving organized information.',
        'Focused on understanding SQL queries, data consistency, and backend database logic.'
      ],
      tags: ['Python', 'MySQL'],
      note: 'Built as a learning project focused on relational database design and Python integration.'
    },
    rivo: {
      number: 'PROJECT 02',
      status: 'Rental Management',
      title: 'Rivo',
      description:
        'A vehicle rental management project focused on organizing vehicle information and rental operations.',
      highlights: [
        'Centralized organization of vehicle details and availability status.',
        'Structured rental workflow concepts built around relational tables in PostgreSQL.',
        'Explored using Supabase as a managed PostgreSQL environment.'
      ],
      tags: ['Supabase', 'PostgreSQL'],
      note: 'Focused on organizing vehicle records and rental operations clearly.'
    },
    spendly: {
      number: 'PROJECT 03',
      status: 'Concept / Prototype',
      title: 'Spendly',
      description:
        'A personal finance and expense tracking application concept that helps users monitor income, expenses, budgets and savings goals.',
      highlights: [
        'Interface concept covering income tracking, expense logging, and monthly budget views.',
        'Clear visual layout exploring how savings goals can be presented simply.',
        'Planned with core web fundamentals: semantic HTML, responsive CSS, and vanilla JavaScript.'
      ],
      tags: ['HTML', 'CSS', 'JavaScript'],
      note: 'Presented as a project concept / prototype — not a completed production application.'
    }
  };

  /* -----------------------------------------------------------------------
     2. DOM REFERENCES
     ----------------------------------------------------------------------- */
  const root = document.documentElement;
  const body = document.body;
  const header = document.querySelector('.site-header');
  const progressBar = document.getElementById('scrollProgressBar');
  const themeToggle = document.getElementById('themeToggle');
  const menuToggle = document.getElementById('menuToggle');
  const menuClose = document.getElementById('menuClose');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('[data-nav-link]');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');
  const sections = document.querySelectorAll('main section[id]');
  const backToTop = document.getElementById('backToTop');
  const yearEl = document.getElementById('currentYear');
  const heroArt = document.getElementById('heroArt');
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const liveRegion = document.getElementById('liveRegion');

  // Modal references
  const modal = document.getElementById('projectModal');
  const modalDialog = modal ? modal.querySelector('.modal__dialog') : null;
  const modalCloseBtn = document.getElementById('modalClose');
  const modalNumber = document.getElementById('modalNumber');
  const modalStatus = document.getElementById('modalStatus');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalTags = document.getElementById('modalTags');
  const modalNote = document.getElementById('modalNote');

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let lastFocusedElement = null;

  /* -----------------------------------------------------------------------
     3. CURRENT YEAR IN FOOTER
     ----------------------------------------------------------------------- */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* -----------------------------------------------------------------------
     4. THEME TOGGLE (LIGHT / DARK)
     ----------------------------------------------------------------------- */
  function updateThemeUI(theme) {
    root.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#141311' : '#F7F6F2');
    }
    if (themeToggle) {
      const nextLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      themeToggle.setAttribute('aria-label', nextLabel);
    }
  }

  // Sync aria-label with initial theme set in <head>
  updateThemeUI(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      updateThemeUI(next);
      try {
        localStorage.setItem('irin-portfolio-theme', next);
      } catch (e) {
        // Ignore storage errors in private contexts
      }
      announce('Switched to ' + next + ' theme');
    });
  }

  /* -----------------------------------------------------------------------
     5. MOBILE NAVIGATION DRAWER
     ----------------------------------------------------------------------- */
  function openMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    menuToggle.setAttribute('aria-expanded', 'true');
    body.classList.add('no-scroll');
    if (menuClose) menuClose.focus();
  }

  function closeMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    menuToggle.setAttribute('aria-expanded', 'false');
    body.classList.remove('no-scroll');
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', openMobileMenu);
  }

  if (menuClose) {
    menuClose.addEventListener('click', closeMobileMenu);
  }

  document.querySelectorAll('[data-close-menu]').forEach(function (el) {
    el.addEventListener('click', closeMobileMenu);
  });

  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMobileMenu);
  });

  /* -----------------------------------------------------------------------
     6. SCROLL EFFECTS: HEADER BORDER, PROGRESS BAR, BACK-TO-TOP, ACTIVE NAV
     ----------------------------------------------------------------------- */
  function handleScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 16);
    }

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
    }

    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollY > 420);
    }

    // Active navigation highlighting
    let activeId = '';
    const offset = scrollY + window.innerHeight * 0.32;

    sections.forEach(function (section) {
      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (offset >= top && offset < bottom) {
        activeId = section.id;
      }
    });

    navLinks.forEach(function (link) {
      const target = link.getAttribute('href').replace('#', '');
      link.classList.toggle('is-active', target === activeId);
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(function () {
          handleScroll();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  // Run once on initial load
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  /* -----------------------------------------------------------------------
     7. SCROLL-TRIGGERED REVEAL ANIMATIONS
     ----------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* -----------------------------------------------------------------------
     8. SUBTLE PARALLAX ON HERO CSS COMPOSITION
     ----------------------------------------------------------------------- */
  if (heroArt && !prefersReducedMotion) {
    heroArt.addEventListener('mousemove', function (e) {
      const rect = heroArt.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width - 0.5;
      const relY = (e.clientY - rect.top) / rect.height - 0.5;
      heroArt.style.setProperty('--tilt-x', (relX * 14).toFixed(2) + 'px');
      heroArt.style.setProperty('--tilt-y', (relY * 14).toFixed(2) + 'px');
    });

    heroArt.addEventListener('mouseleave', function () {
      heroArt.style.setProperty('--tilt-x', '0px');
      heroArt.style.setProperty('--tilt-y', '0px');
    });
  }

  /* -----------------------------------------------------------------------
     9. PROJECT DETAILS MODAL
     ----------------------------------------------------------------------- */
  function openProjectModal(projectId, triggerEl) {
    const data = PROJECTS[projectId];
    if (!data || !modal) return;

    lastFocusedElement = triggerEl || document.activeElement;

    modalNumber.textContent = data.number;
    modalStatus.textContent = data.status;
    modalTitle.textContent = data.title;
    modalDescription.textContent = data.description;
    modalNote.textContent = data.note;

    modalHighlights.innerHTML = '';
    data.highlights.forEach(function (item) {
      const li = document.createElement('li');
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTags.innerHTML = '';
    data.tags.forEach(function (tag) {
      const li = document.createElement('li');
      li.textContent = tag;
      modalTags.appendChild(li);
    });

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    body.classList.add('no-scroll');

    if (modalDialog) {
      modalDialog.focus();
    }
  }

  function closeProjectModal() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    body.classList.remove('no-scroll');

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  document.querySelectorAll('[data-open-project]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openProjectModal(btn.getAttribute('data-open-project'), btn);
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
  }

  document.querySelectorAll('[data-close-modal]').forEach(function (el) {
    el.addEventListener('click', closeProjectModal);
  });

  // Global Escape handler for drawer and modal
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (modal && modal.classList.contains('is-open')) {
        closeProjectModal();
      } else if (mobileMenu && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    }
  });

  /* -----------------------------------------------------------------------
     10. COPY PLACEHOLDER EMAIL BUTTON
     ----------------------------------------------------------------------- */
  if (copyEmailBtn) {
    let resetTimer = null;
    copyEmailBtn.addEventListener('click', function () {
      const text = copyEmailBtn.getAttribute('data-copy');
      if (!text) return;

      const finish = function (label, message) {
        copyEmailBtn.textContent = label;
        announce(message);
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          copyEmailBtn.textContent = 'Copy';
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(function () {
            finish('Copied', 'Placeholder email address copied to clipboard');
          })
          .catch(function () {
            finish('Copy manually', 'Could not copy automatically');
          });
      } else {
        finish('Copy manually', 'Clipboard API unavailable');
      }
    });
  }

  /* -----------------------------------------------------------------------
     11. ACCESSIBILITY LIVE REGION HELPER
     ----------------------------------------------------------------------- */
  function announce(message) {
    if (!liveRegion) return;
    liveRegion.textContent = '';
    window.setTimeout(function () {
      liveRegion.textContent = message;
    }, 30);
  }
})();
