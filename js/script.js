document.addEventListener('DOMContentLoaded', () => {
  const PROJECT_LINKS = {
    twitter: 'https://x.com/1bull_mama',
    telegram: '#',
    discord: '#',
    website: '#',
    dexscreener: 'https://dexscreener.com',
    dextools: '#',
    coinmarketcap: '#',
    coingecko: '#',
    buy: '#buy',
    explorer: '#'
  };

  const yearItems = document.querySelectorAll('#year');
  yearItems.forEach((item) => {
    item.textContent = new Date().getFullYear();
  });

  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  const loader = document.getElementById('page-loader');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => loader.classList.add('hidden'), 450);
    });
  }

  const progressBar = document.getElementById('scroll-progress');
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const height = document.documentElement.scrollHeight - window.innerHeight;
    const progress = height > 0 ? (scrollTop / height) * 100 : 0;
    if (progressBar) progressBar.style.width = `${progress}%`;
  };
  updateProgress();
  window.addEventListener('scroll', updateProgress, { passive: true });

  const cursor = document.getElementById('custom-cursor');
  const pointerFine = window.matchMedia('(pointer: fine)').matches;
  if (pointerFine && cursor) {
    window.addEventListener('mousemove', (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    });
    document.querySelectorAll('a, button, .info-card, .timeline-item, .faq-item, .btn, .stat-card').forEach((element) => {
      element.addEventListener('mouseenter', () => cursor.classList.add('active'));
      element.addEventListener('mouseleave', () => cursor.classList.remove('active'));
    });
  } else if (cursor) {
    cursor.style.display = 'none';
  }

  // Hero character parallax & subtle cape motion + cinematic lighting
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    const hero = document.querySelector('.hero-section');
    const moonOrbit = document.querySelector('.moon-orbit');
    const heroImg = document.querySelector('.hero-image');
    const moonHalo = document.querySelector('.moon-halo');
    let rafParallax = null;
    const maxOffset = 10; // px
    const maxRotate = 3; // deg
    const state = { x: 0, y: 0 };

    const onHeroMove = (e) => {
      const rect = hero.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;
      state.x = dx;
      state.y = dy;
      if (rafParallax) cancelAnimationFrame(rafParallax);
      rafParallax = requestAnimationFrame(() => {
        const tx = -state.x * maxOffset;
        const ty = -state.y * (maxOffset * 0.6);
        const rot = state.x * maxRotate;
        if (moonOrbit) moonOrbit.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg)`;
        if (heroImg) heroImg.style.transform = `translate3d(calc(-50% + ${tx * 0.4}px), ${ty * 0.6}px, 0) rotate(${rot * 0.45}deg)`;
        // subtle cape effect by gently rotating the orbit pseudo-layer (non-destructive)
        if (moonHalo) moonHalo.style.filter = `blur(${18 + Math.abs(state.x) * 6}px) saturate(${1 + Math.abs(state.x) * 0.1})`;
      });
    };

    hero?.addEventListener('mousemove', onHeroMove);
    hero?.addEventListener('mouseleave', () => {
      if (rafParallax) cancelAnimationFrame(rafParallax);
      if (moonOrbit) moonOrbit.style.transform = '';
      if (heroImg) heroImg.style.transform = '';
      if (moonHalo) moonHalo.style.filter = '';
    });

    // cinematic lighting on scroll: adjust moon glow & page warmth near CTA
    const root = document.documentElement;
    const updateLighting = () => {
      const scroll = window.scrollY || document.documentElement.scrollTop;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      const t = docH > 0 ? Math.min(1, scroll / docH) : 0;
      // moon glow intensity
      const glow = 0.12 + t * 0.18; // 0.12 -> 0.3
      root.style.setProperty('--moon-glow-alpha', String(glow));
      // warm CTA: slightly increase gold hue near bottom
      const warmth = 1 + t * 0.08;
      root.style.setProperty('--cta-warmth', String(warmth));
    };
    updateLighting();
    window.addEventListener('scroll', () => { requestAnimationFrame(updateLighting); }, { passive: true });
  }

  // Section-driven cinematic lighting and parallax variables
  const sectionThemes = {
    home: { nebula: 0.06, stars: 0.6, particles: 0.5, moonGlow: 0.12, warmth: 1 },
    about: { nebula: 0.07, stars: 0.55, particles: 0.45, moonGlow: 0.08, warmth: 0.98 },
    tokenomics: { nebula: 0.08, stars: 0.5, particles: 0.55, moonGlow: 0.06, warmth: 1.02 },
    roadmap: { nebula: 0.05, stars: 0.45, particles: 0.42, moonGlow: 0.05, warmth: 0.96 },
    community: { nebula: 0.08, stars: 0.7, particles: 0.6, moonGlow: 0.07, warmth: 1.05 },
    faq: { nebula: 0.04, stars: 0.42, particles: 0.3, moonGlow: 0.06, warmth: 0.95 },
    buy: { nebula: 0.09, stars: 0.75, particles: 0.7, moonGlow: 0.2, warmth: 1.15 }
  };

  const lerp = (a, b, t) => a + (b - a) * t;
  const animState = { nebula: 0.06, stars: 0.6, particles: 0.5, moonGlow: 0.12, warmth: 1 };
  let themeAnimRaf = null;

  const applyThemeVars = () => {
    const root = document.documentElement;
    root.style.setProperty('--nebula-alpha', String(animState.nebula));
    root.style.setProperty('--star-brightness', String(animState.stars));
    root.style.setProperty('--particle-energy', String(animState.particles));
    root.style.setProperty('--moon-glow-alpha', String(animState.moonGlow));
    root.style.setProperty('--cta-warmth', String(animState.warmth));
  };

  const animateToTheme = (target) => {
    if (themeAnimRaf) cancelAnimationFrame(themeAnimRaf);
    const start = { ...animState };
    const dur = 700 + Math.random() * 200; // 700-900ms
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const ease = p * (2 - p);
      animState.nebula = lerp(start.nebula, target.nebula, ease);
      animState.stars = lerp(start.stars, target.stars, ease);
      animState.particles = lerp(start.particles, target.particles, ease);
      animState.moonGlow = lerp(start.moonGlow, target.moonGlow, ease);
      animState.warmth = lerp(start.warmth, target.warmth, ease);
      applyThemeVars();
      if (p < 1) themeAnimRaf = requestAnimationFrame(tick);
    };
    themeAnimRaf = requestAnimationFrame(tick);
  };

  // Observe sections and trigger theme transitions
  const sectionEls = Array.from(document.querySelectorAll('main section[id]'));
  if ('IntersectionObserver' in window) {
    const secObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.target.id) return;
        if (entry.isIntersecting) {
          const id = entry.target.id;
          const theme = sectionThemes[id] || sectionThemes.home;
          animateToTheme(theme);
        }
      });
    }, { threshold: 0.38 });
    sectionEls.forEach(s => secObserver.observe(s));
  }

  const tiltTargets = document.querySelectorAll('[data-tilt]');
  tiltTargets.forEach((target) => {
    target.addEventListener('mousemove', (event) => {
      const rect = target.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * -10;
      target.querySelector('img')?.style.setProperty('transform', `rotateY(${x}deg) rotateX(${y}deg) scale(1.02)`);
    });
    target.addEventListener('mouseleave', () => {
      target.querySelector('img')?.style.removeProperty('transform');
    });
  });

  const ctaImage = document.querySelector('.cta-image');
  if (ctaImage) {
    const updateCtaParallax = () => {
      const rect = ctaImage.getBoundingClientRect();
      const offset = Math.max(-30, Math.min(30, ((window.innerHeight - rect.top) / window.innerHeight - 0.5) * 40));
      ctaImage.style.transform = `translate3d(0, ${offset}px, 0) scale(1.04)`;
    };
    updateCtaParallax();
    window.addEventListener('scroll', updateCtaParallax, { passive: true });
  }

  const animateCounters = () => {
    const counters = Array.from(document.querySelectorAll('[data-target]'));
    if (!counters.length) return;

    const formatValue = (el, value) => {
      const text = el.textContent?.trim() ?? '';
      if (text.startsWith('$')) return `$${value.toLocaleString()}`;
      return value.toLocaleString();
    };

    const runCounter = (counter) => {
      const target = Number(counter.dataset.target || 0);
      if (!target) return;
      const duration = 1400;
      const start = performance.now();
      const initial = 0;

      const step = (timestamp) => {
        const progress = Math.min((timestamp - start) / duration, 1);
        const current = Math.floor(initial + (target - initial) * progress);
        counter.textContent = formatValue(counter, current);
        if (progress < 1) requestAnimationFrame(step);
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach((counter) => observer.observe(counter));
  };

  animateCounters();

  const backToTop = document.querySelector('.back-to-top');
  if (backToTop) {
    const toggleButton = () => {
      backToTop.style.opacity = window.scrollY > 480 ? '1' : '0';
      backToTop.style.pointerEvents = window.scrollY > 480 ? 'auto' : 'none';
    };
    toggleButton();
    window.addEventListener('scroll', toggleButton, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  const bindProjectLinks = () => {
    const linkElements = Array.from(document.querySelectorAll('[data-link]'));
    linkElements.forEach((element) => {
      const key = element.getAttribute('data-link');
      if (!key) return;
      const url = PROJECT_LINKS[key] || '#';
      element.setAttribute('href', url);
      if (url !== '#' && url.startsWith('http')) {
        element.setAttribute('target', '_blank');
        element.setAttribute('rel', 'noopener noreferrer');
      } else {
        element.removeAttribute('target');
        element.removeAttribute('rel');
      }
    });
  };

  bindProjectLinks();

  // Populate dashboard values from PROJECT_CONFIG
  const populateDashboard = () => {
    const cfg = window.PROJECT_CONFIG || {};
    // map keys to elements
    document.querySelectorAll('[data-config-key]').forEach((el) => {
      const key = el.getAttribute('data-config-key');
      if (!key) return;
      const val = cfg[key];
      if (val === undefined || val === null) return;
      if (key === 'moonProgress') {
        const pct = Number(val) || 0;
        el.textContent = pct;
        // set progress bar width
        const bar = el.closest('.dashboard-card')?.querySelector('.progress-bar i');
        if (bar) bar.style.width = `${pct}%`;
      } else {
        el.textContent = val;
      }
    });

    // contract explorer link
    const explorerLink = document.querySelector('[data-action="view-explorer"]');
    if (explorerLink) {
      const url = (cfg.explorer) || '#';
      explorerLink.setAttribute('href', url);
      if (url && url.startsWith('http')) {
        explorerLink.setAttribute('target', '_blank');
        explorerLink.setAttribute('rel', 'noopener noreferrer');
      } else {
        explorerLink.removeAttribute('target');
        explorerLink.removeAttribute('rel');
      }
    }

    // contract address display (ensure it's fill)
    const contractEls = document.querySelectorAll('[data-config-key="contractAddress"]');
    contractEls.forEach((c) => { c.textContent = cfg.contractAddress || '0x0000000000000000000000000000000000000000'; });
  };

  populateDashboard();

  // Copy button behavior
  document.querySelectorAll('[data-action="copy-contract"]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      const cfg = window.PROJECT_CONFIG || {};
      const text = cfg.contractAddress || '';
      try {
        await navigator.clipboard.writeText(text);
        const card = btn.closest('.dashboard-card');
        const tip = card?.querySelector('.copy-tooltip');
        if (tip) {
          tip.classList.add('show');
          setTimeout(() => tip.classList.remove('show'), 2000);
        }
      } catch (err) {
        console.error('Copy failed', err);
      }
    });
  });

  /* --- Smooth in-page scrolling with header offset and active nav highlighting --- */
  const header = document.querySelector('.site-header');
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  const sections = navLinks.map(l => {
    const href = l.getAttribute('href');
    if (!href || !href.startsWith('#')) return null;
    return document.querySelector(href);
  }).filter(Boolean);

  const headerHeight = header ? header.offsetHeight : 72;
  document.documentElement.style.setProperty('--header-offset', `${headerHeight}px`);

  // Click handler for anchor links to apply offset
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(href);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const top = window.scrollY + rect.top - headerHeight - 12;
      window.scrollTo({ top, behavior: 'smooth' });
      // close mobile nav
      if (siteNav && siteNav.classList.contains('open')) {
        siteNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Active link highlighting when scrolling
  if ('IntersectionObserver' in window && sections.length) {
    const observerOptions = {
      root: null,
      rootMargin: `-${headerHeight}px 0px -40% 0px`,
      threshold: 0.15,
    };
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.target.id) return;
        const id = `#${entry.target.id}`;
        const link = document.querySelector(`.site-nav a[href="${id}"]`);
        if (entry.isIntersecting) {
          navLinks.forEach(l => l.classList.remove('active'));
          if (link) link.classList.add('active');
        }
      });
    }, observerOptions);
    sections.forEach(s => sectionObserver.observe(s));
  }

  // Easter eggs: triple-click moon launches a rocket; keyboard sequences trigger effects
  (function setupEasterEggs() {
    const moonEl = document.querySelector('.moon');
    let clickCount = 0;
    let clickTimer = null;
    moonEl?.addEventListener('click', (e) => {
      clickCount += 1;
      if (clickTimer) clearTimeout(clickTimer);
      clickTimer = setTimeout(() => { clickCount = 0; }, 800);
      if (clickCount >= 3) {
        clickCount = 0;
        // launch a rocket and spawn a small burst
        window.MOMBULL_PARTICLES?.spawnRocket();
        const rect = moonEl.getBoundingClientRect();
        window.MOMBULL_PARTICLES?.spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 18);
      }
    });

    // keyboard sequences
    const buffer = [];
    window.addEventListener('keydown', (e) => {
      if (e.key && e.key.length === 1) {
        buffer.push(e.key.toLowerCase());
        if (buffer.length > 20) buffer.shift();
        const str = buffer.join('');
        if (str.includes('bull')) {
          buffer.length = 0;
          window.MOMBULL_PARTICLES?.spawnRocket();
          window.MOMBULL_PARTICLES?.spawnRocket();
        }
        if (str.includes('moon')) {
          buffer.length = 0;
          // brighten moon glow temporarily
          const root = document.documentElement;
          const prev = parseFloat(getComputedStyle(root).getPropertyValue('--moon-glow-alpha')) || 0.12;
          root.style.setProperty('--moon-glow-alpha', String(Math.min(0.6, prev + 0.36)));
          setTimeout(() => root.style.setProperty('--moon-glow-alpha', String(prev)), 1800);
        }
        if (str.includes('hodl')) {
          buffer.length = 0;
          // diamond sparkle: bursts around hero
          const hero = document.querySelector('.hero-visual');
          const rect = hero?.getBoundingClientRect();
          const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
          const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
          for (let i = 0; i < 6; i++) window.MOMBULL_PARTICLES?.spawnBurst(cx + (Math.random()-0.5)*120, cy + (Math.random()-0.5)*120, 10);
        }
      }
    });
  })();

  // Buy button proximity glow + click burst feedback
  (function setupBuyInteractions() {
    if (!pointerFine) return;
    const buyButtons = Array.from(document.querySelectorAll('.btn-primary'));
    const maxDist = 160;
    window.addEventListener('mousemove', (e) => {
      buyButtons.forEach((btn) => {
        const r = btn.getBoundingClientRect();
        const bx = r.left + r.width / 2;
        const by = r.top + r.height / 2;
        const dx = e.clientX - bx;
        const dy = e.clientY - by;
        const d = Math.sqrt(dx*dx + dy*dy);
        const intensity = Math.max(0, 1 - (d / maxDist));
        if (intensity > 0) {
          btn.style.boxShadow = `0 0 ${20 + intensity * 40}px rgba(0,240,216,${0.12 + intensity * 0.35})`;
          btn.style.transform = `translateZ(0) scale(${1 + intensity * 0.02})`;
        } else {
          btn.style.boxShadow = '';
          btn.style.transform = '';
        }
      });
    });

    buyButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const x = e.clientX;
        const y = e.clientY;
        window.MOMBULL_PARTICLES?.spawnBurst(x, y, 16);
      });
    });
  })();

});
