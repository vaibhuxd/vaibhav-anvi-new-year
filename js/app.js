/* ==========================================================================
   Main Application Orchestrator
   - Exact loading screen sequence from https://iloveanvi.netlify.app/
   - Opening Identity Gate ("Who are you, Vaibhav or Anvi?")
   - Auto-import of shared ?seal= links
   - Scroll reveals, hero parallax, secret heart overlay, and toast utility
   ========================================================================== */

(function (global) {
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 3600);
  }

  // Exact loading screen sequence matching https://iloveanvi.netlify.app/
  function initExactLoader() {
    const messages = ['Finding our memories…', 'Collecting smiles…', 'Loading chaos…', 'Almost there…'];
    let step = 0;
    const copy = document.querySelector('#loader-copy');
    const loader = document.querySelector('#loader');
    if (!loader || !copy) return;

    const ticker = setInterval(() => {
      copy.textContent = messages[++step % messages.length];
    }, 650);

    const dismiss = () => {
      setTimeout(() => {
        clearInterval(ticker);
        loader.classList.add('done');
      }, 1150);
    };

    if (document.readyState === 'complete') {
      dismiss();
    } else {
      window.addEventListener('load', dismiss, { once: true });
    }
  }

  function updateGateStatuses() {
    ['vaibhav', 'anvi'].forEach((person) => {
      const badge = document.getElementById(`gate-status-${person}`);
      if (!badge) return;
      const sealed = global.ARCHIVE_STORAGE.getSealedMeta(person);
      const drafts = Object.keys(global.ARCHIVE_STORAGE.getDrafts(person)).length;

      if (sealed.count === 10) {
        badge.textContent = '10 / 10 SEALED ♥';
        badge.classList.add('is-sealed');
      } else if (sealed.count > 0) {
        badge.textContent = `${sealed.count} / 10 SEALED`;
        badge.classList.add('is-sealed');
      } else if (drafts > 0) {
        badge.textContent = `${drafts} DRAFT${drafts === 1 ? '' : 'S'} SAVED`;
        badge.classList.remove('is-sealed');
      } else {
        badge.textContent = '0 / 10 SEALED';
        badge.classList.remove('is-sealed');
      }
    });
  }

  function openIdentityGate() {
    updateGateStatuses();
    const gate = document.getElementById('identity-gate');
    const exp = document.getElementById('top');
    if (gate) gate.classList.remove('hidden-gate');
    if (exp) exp.setAttribute('aria-hidden', 'true');
    document.body.classList.add('gate-open');
  }

  function enterAsPerson(person) {
    global.ARCHIVE_DECK.setPerson(person);
    global.ARCHIVE_VAULT.refresh();

    const gate = document.getElementById('identity-gate');
    const exp = document.getElementById('top');
    if (gate) gate.classList.add('hidden-gate');
    if (exp) {
      exp.classList.add('visible');
      exp.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.remove('gate-open');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function switchToPerson(person) {
    global.ARCHIVE_DECK.setPerson(person);
    global.ARCHIVE_VAULT.refresh();
    updateGateStatuses();
    const me = person === 'vaibhav' ? 'Vaibhav' : 'Anvi';
    const partner = person === 'vaibhav' ? 'Anvi' : 'Vaibhav';
    showToast(`Switched to ${me}'s path — answering about ${partner} ♥`);
    const deck = document.getElementById('truth-or-dare');
    if (deck) deck.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Check if URL contains ?seal=... from partner's device
  function checkIncomingSealedLink() {
    const params = new URLSearchParams(window.location.search);
    const sealCode = params.get('seal');
    if (!sealCode) return;

    const result = global.ARCHIVE_STORAGE.importSealedCode(sealCode);
    if (result.ok) {
      const who = result.person === 'vaibhav' ? 'Vaibhav' : 'Anvi';
      setTimeout(() => {
        showToast(`${who}'s sealed envelope (${result.count} answers) arrived & locked until midnight ♥`);
      }, 1900);
      // Clean URL parameter while preserving preview flags if present
      params.delete('seal');
      const cleanQuery = params.toString();
      const newUrl = window.location.pathname + (cleanQuery ? `?${cleanQuery}` : '') + window.location.hash;
      window.history.replaceState({}, '', newUrl);
    }
  }

  function initObserversAndParallax() {
    // Chapter scroll reveal (threshold: 0.12 — exact match to reference site)
    const chapters = document.querySelectorAll('.chapter');
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: '0px 0px -30px 0px' }
      );
      chapters.forEach((c) => observer.observe(c));
    } else {
      chapters.forEach((c) => c.classList.add('in-view'));
    }

    // Subtle hero mouse-parallax (±4px matching reference site)
    const heroPhoto = document.getElementById('hero-photo');
    const gateImg = document.getElementById('gate-bg-img');
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.addEventListener('mousemove', (e) => {
        const dx = (e.clientX / window.innerWidth - 0.5) * 8;
        const dy = (e.clientY / window.innerHeight - 0.5) * 8;
        if (heroPhoto) heroPhoto.style.transform = `scale(1.08) translate(${-dx}px, ${-dy}px)`;
        if (gateImg) gateImg.style.transform = `scale(1.08) translate(${-dx}px, ${-dy}px)`;
      });
    }

    // Sticky nav glass transition
    const nav = document.getElementById('site-nav');
    window.addEventListener('scroll', () => {
      if (!nav) return;
      nav.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  function initChromeControls() {
    // Identity Gate cards
    document.querySelectorAll('[data-choose-person]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const person = btn.dataset.choosePerson;
        enterAsPerson(person);
      });
    });

    // Switch person button in top nav re-opens the opening identity gate
    const switchNavBtn = document.getElementById('switch-person-btn');
    if (switchNavBtn) {
      switchNavBtn.addEventListener('click', openIdentityGate);
    }

    // Mobile nav toggle
    const menuBtn = document.getElementById('nav-menu-btn');
    const nav = document.getElementById('site-nav');
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', () => {
        const open = nav.classList.toggle('mobile-nav-open');
        menuBtn.setAttribute('aria-expanded', String(open));
        menuBtn.textContent = open ? 'CLOSE ×' : 'MENU';
      });
      nav.querySelectorAll('.nav-links a').forEach((link) => {
        link.addEventListener('click', () => {
          nav.classList.remove('mobile-nav-open');
          menuBtn.setAttribute('aria-expanded', 'false');
          menuBtn.textContent = 'MENU';
        });
      });
    }

    // Sound toggle buttons (gate + nav)
    document.querySelectorAll('[data-sound-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const on = global.ARCHIVE_AUDIO.toggleAmbient();
        showToast(on ? 'Soft ambient chime on ♥' : 'Ambient sound muted');
      });
    });

    // Generic dialog close buttons + backdrop close
    document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.closeDialog;
        const dlg = document.getElementById(id);
        if (dlg) dlg.close();
      });
    });
    document.querySelectorAll('dialog.editorial-dialog').forEach((dlg) => {
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) dlg.close();
      });
    });

    // Secret heart full-bleed crimson overlay
    const secretBtn = document.getElementById('secret-heart-btn');
    const secretOverlay = document.getElementById('secret-overlay');
    const secretClose = document.getElementById('secret-close-btn');

    if (secretBtn && secretOverlay) {
      secretBtn.addEventListener('click', () => {
        secretOverlay.classList.add('open');
        secretOverlay.setAttribute('aria-hidden', 'false');
      });
    }
    if (secretClose && secretOverlay) {
      secretClose.addEventListener('click', () => {
        secretOverlay.classList.remove('open');
        secretOverlay.setAttribute('aria-hidden', 'true');
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && secretOverlay && secretOverlay.classList.contains('open')) {
        secretOverlay.classList.remove('open');
        secretOverlay.setAttribute('aria-hidden', 'true');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initExactLoader();
    checkIncomingSealedLink();
    global.ARCHIVE_COUNTDOWN.init();
    global.ARCHIVE_DECK.init();
    global.ARCHIVE_VAULT.init();
    global.ARCHIVE_REWIND.init();
    initObserversAndParallax();
    initChromeControls();
    updateGateStatuses();
  });

  global.ARCHIVE_APP = {
    showToast,
    updateGateStatuses,
    openIdentityGate,
    enterAsPerson,
    switchToPerson
  };
})(window);
