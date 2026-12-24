'use strict';

// ==========================================================================
// RoboLab N9 — საერთო ინტერაქტიული ფუნქციონალი (Vanilla JavaScript)
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  initCurrentYear();
  initHeaderAndMenu();
  initScrollProgress();
  initActiveNavTracking();
  initScrollReveal();
  initFilters();
  initMediaModal();
  initCopyButtons();
});

/**
 * ზედა ყვითელი სქროლ-ინდიკატორის განახლება
 */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  let ticking = false;

  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    bar.style.width = `${Math.min(100, Math.max(0, progress)).toFixed(2)}%`;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateProgress();
}

/**
 * ფუტერში მიმდინარე წლის ავტომატური განახლება
 */
function initCurrentYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/**
 * ჰედერის სქროლ-ეფექტი და მობილური ნავიგაციის მართვა
 */
function initHeaderAndMenu() {
  const header = document.getElementById('site-header');
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('primary-nav');

  if (!header) return;

  const updateHeaderState = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  if (!toggle || !nav) return;

  const setMenuOpen = (isOpen) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute(
      'aria-label',
      isOpen ? 'ნავიგაციის დახურვა' : 'ნავიგაციის გახსნა'
    );
    nav.classList.toggle('is-open', isOpen);
  };

  toggle.addEventListener('click', () => {
    const isExpanded = toggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isExpanded);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
      toggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 820) {
      setMenuOpen(false);
    }
  });
}

/**
 * აქტიური გვერდის მონიშვნა მთავარ ნავიგაციაში
 */
function initActiveNavTracking() {
  const navLinks = document.querySelectorAll('.primary-nav .nav-link');
  if (!navLinks.length) return;

  const rawPath = window.location.pathname.replace(/\\/g, '/');
  const currentFile = rawPath.split('/').pop() || 'index.html';

  navLinks.forEach((link) => {
    const href = link.getAttribute('href') || '';
    const linkFile = href.split('/').pop() || 'index.html';
    const isActive = linkFile === currentFile;

    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * ელემენტების ნაზი გამოჩენა სქროლზე
 */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -30px 0px',
    }
  );

  elements.forEach((el) => observer.observe(el));
}

/**
 * უნივერსალური კატეგორიის ფილტრი (პროექტები, აქტივობები, გალერეა)
 */
function initFilters() {
  const filterBars = document.querySelectorAll('.filter-bar[data-filter-target]');
  if (!filterBars.length) return;

  filterBars.forEach((bar) => {
    const targetId = bar.dataset.filterTarget;
    const targetContainer = document.getElementById(targetId);
    if (!targetContainer) return;

    const buttons = bar.querySelectorAll('.filter-btn');
    const items = targetContainer.querySelectorAll('[data-category]');

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.dataset.filter;

        buttons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle('is-active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });

        items.forEach((item) => {
          const categories = (item.dataset.category || '').split(/\s+/);
          const matches = selected === 'all' || categories.includes(selected);
          item.hidden = !matches;
          if (matches) {
            item.classList.add('is-visible');
          }
        });
      });
    });
  });
}

/**
 * უნივერსალური მოდალური ფანჯარა პროექტების დეტალებისა და გალერეისთვის
 */
function initMediaModal() {
  const modal = document.getElementById('media-modal');
  if (!modal) return;

  const modalImage = document.getElementById('modal-image');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalDescription = document.getElementById('modal-description');
  const modalMeta = document.getElementById('modal-meta');
  const modalGalleryNav = document.getElementById('modal-gallery-nav');
  const prevBtn = document.getElementById('modal-prev');
  const nextBtn = document.getElementById('modal-next');
  const closeTriggers = modal.querySelectorAll('[data-modal-close]');

  const allGalleryTriggers = Array.from(
    document.querySelectorAll('[data-modal-type="gallery"]')
  );
  const projectTriggers = Array.from(
    document.querySelectorAll('[data-modal-type="project"]')
  );

  let visibleGalleryTriggers = [];
  let activeGalleryIndex = -1;
  let lastFocusedElement = null;

  const getVisibleGalleryTriggers = () =>
    allGalleryTriggers.filter((btn) => !btn.closest('[hidden]'));

  const populateModal = (el) => {
    modalImage.src = el.dataset.modalImage || '';
    modalImage.alt = el.dataset.modalAlt || '';
    modalTitle.textContent = el.dataset.modalTitle || '';
    modalDescription.textContent = el.dataset.modalDescription || '';

    const tagText = el.dataset.modalTag;
    if (tagText) {
      modalTag.textContent = tagText;
      modalTag.hidden = false;
    } else {
      modalTag.hidden = true;
    }

    const metaText = el.dataset.modalMeta;
    if (metaText) {
      modalMeta.textContent = metaText;
      modalMeta.hidden = false;
    } else {
      modalMeta.hidden = true;
    }
  };

  const openModal = (el, isGallery = false) => {
    lastFocusedElement = document.activeElement;

    if (isGallery) {
      visibleGalleryTriggers = getVisibleGalleryTriggers();
      activeGalleryIndex = visibleGalleryTriggers.indexOf(el);
    } else {
      visibleGalleryTriggers = [];
      activeGalleryIndex = -1;
    }

    populateModal(el);
    modalGalleryNav.hidden = !(isGallery && visibleGalleryTriggers.length > 1);

    modal.hidden = false;
    document.body.classList.add('modal-open');

    const closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    modalImage.src = '';
    activeGalleryIndex = -1;

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  const stepGallery = (direction) => {
    if (activeGalleryIndex < 0 || !visibleGalleryTriggers.length) return;
    activeGalleryIndex =
      (activeGalleryIndex + direction + visibleGalleryTriggers.length) %
      visibleGalleryTriggers.length;
    populateModal(visibleGalleryTriggers[activeGalleryIndex]);
  };

  allGalleryTriggers.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn, true));
  });

  projectTriggers.forEach((card) => {
    card.addEventListener('click', () => openModal(card, false));
  });

  closeTriggers.forEach((trigger) => {
    trigger.addEventListener('click', closeModal);
  });

  if (prevBtn) prevBtn.addEventListener('click', () => stepGallery(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => stepGallery(1));

  document.addEventListener('keydown', (event) => {
    if (modal.hidden) return;
    if (event.key === 'Escape') {
      closeModal();
    } else if (event.key === 'ArrowLeft' && activeGalleryIndex >= 0) {
      stepGallery(-1);
    } else if (event.key === 'ArrowRight' && activeGalleryIndex >= 0) {
      stepGallery(1);
    }
  });
}

/**
 * საკონტაქტო ველების კოპირება და მოკლე შეტყობინება
 */
function initCopyButtons() {
  const buttons = document.querySelectorAll('.copy-btn[data-copy]');
  const toast = document.getElementById('toast');
  if (!buttons.length) return;

  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  };

  const fallbackCopy = (text) => {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(temp);
    }
  };

  buttons.forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.dataset.copy;
      if (!value) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch {
          copied = fallbackCopy(value);
        }
      } else {
        copied = fallbackCopy(value);
      }

      if (copied) {
        showToast('ტექსტი დაკოპირდა');
      } else {
        showToast('კოპირება ვერ მოხერხდა');
      }
    });
  });
}
