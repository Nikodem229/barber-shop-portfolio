document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.scrollLeft = 0;
  document.body.scrollLeft = 0;

  initPreloader();
  initMobileMenu();
  initNavbar();
  initScrollProgress();
  initScrollAnimations();
  initActiveNavLinks();
  initCounters();
  initReviewsCarousel();
  initBooking();
});
/* ── Preloader ────────────────────────────────────────── */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('hidden');
      if (window.scrollX !== 0) {
        window.scrollTo(0, window.scrollY);
      }
      document.querySelectorAll('#hero .fade-up').forEach((el, i) => {
        setTimeout(() => el.classList.add('visible'), i * 120);
      });
    }, 900);
  });
}

/* ── Mobile menu ──────────────────────────────────────── */
function initMobileMenu() {
  const menuBtn = document.getElementById('menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const backdrop = document.getElementById('mobile-menu-backdrop');
  const navbar = document.getElementById('navbar');
  const iconOpen = document.getElementById('icon-open');
  const iconClose = document.getElementById('icon-close');

  if (!menuBtn || !mobileMenu) return;

  function closeMobileMenu() {
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    backdrop?.classList.remove('is-visible');
    backdrop?.setAttribute('aria-hidden', 'true');
    navbar?.classList.remove('nav-menu-open');
    iconOpen?.classList.remove('hidden');
    iconClose?.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function openMobileMenu() {
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    backdrop?.classList.add('is-visible');
    backdrop?.setAttribute('aria-hidden', 'false');
    navbar?.classList.add('nav-menu-open');
    iconOpen?.classList.add('hidden');
    iconClose?.classList.remove('hidden');
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  window.closeMobileMenu = closeMobileMenu;

  menuBtn.addEventListener('click', () => {
    if (mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  });

  backdrop?.addEventListener('click', closeMobileMenu);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMobileMenu();
    }
  });

  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', closeMobileMenu);
  });
}

/* ── Navbar scroll ────────────────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => navbar.classList.toggle('nav-scrolled', window.scrollY > 50);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ── Scroll progress bar ──────────────────────────────── */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = docHeight > 0 ? `${(scrollTop / docHeight) * 100}%` : '0%';
  }, { passive: true });
}

/* ── Fade-up animations ───────────────────────────────── */
function initScrollAnimations() {
  const elements = document.querySelectorAll('.fade-up:not(#hero .fade-up)');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ── Active nav links on scroll ───────────────────────── */
function initActiveNavLinks() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ── Animated counters ────────────────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1800;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = (target * eased).toFixed(decimals);
      el.textContent = decimals > 0 ? value : Math.floor(target * eased).toLocaleString('pl-PL');
      if (suffix) el.textContent += suffix;
      if (progress < 1) requestAnimationFrame(step);
      else {
        el.textContent = decimals > 0
          ? target.toFixed(decimals)
          : Math.floor(target).toLocaleString('pl-PL');
        if (suffix) el.textContent += suffix;
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* ── Reviews carousel ─────────────────────────────────── */
function initReviewsCarousel() {
  const track = document.getElementById('reviews-track');
  const dots = document.querySelectorAll('.review-dot');
  const prevBtn = document.getElementById('prev-review');
  const nextBtn = document.getElementById('next-review');
  const carousel = document.getElementById('reviews-carousel');

  if (!track || !dots.length) return;

  const totalSlides = dots.length;
  let currentSlide = 0;
  let autoplayInterval;

  function goToSlide(index) {
    currentSlide = (index + totalSlides) % totalSlides;
    track.style.transform = `translateX(-${currentSlide * 100}%)`;
    dots.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));

    track.querySelectorAll('.review-card').forEach((card) => {
      card.classList.remove('is-entering');
    });
    const activeCard = track.querySelectorAll('.review-slide')[currentSlide]?.querySelector('.review-card');
    if (activeCard) {
      void activeCard.offsetWidth;
      activeCard.classList.add('is-entering');
    }
  }

  function startAutoplay() {
    autoplayInterval = setInterval(() => goToSlide(currentSlide + 1), 6000);
  }

  function resetAutoplay() {
    clearInterval(autoplayInterval);
    startAutoplay();
  }

  prevBtn?.addEventListener('click', () => {
    goToSlide(currentSlide - 1);
    resetAutoplay();
  });

  nextBtn?.addEventListener('click', () => {
    goToSlide(currentSlide + 1);
    resetAutoplay();
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goToSlide(parseInt(dot.dataset.index, 10));
      resetAutoplay();
    });
  });

  let touchStartX = 0;
  carousel?.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  carousel?.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      goToSlide(diff > 0 ? currentSlide + 1 : currentSlide - 1);
      resetAutoplay();
    }
  }, { passive: true });

  startAutoplay();
  goToSlide(0);
}
