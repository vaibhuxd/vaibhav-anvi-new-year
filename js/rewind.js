/* ==========================================================================
   2026 Year in Review — Timeline, Scrapbook, Polaroid Wall, Lightbox & Calls
   ========================================================================== */

(function (global) {
  let activePhotoFilter = 'all';
  let currentGalleryList = [];
  let lightboxIndex = 0;

  // Late-night call slideshow state
  let callIdx = 0;
  let callTimer = null;
  let callPlaying = true;

  const POLAROID_ROTATIONS = [-6, 4.5, -2.5, 5.5, 3, -5, 4, -3, 5, -4, 3.5, -5.5];
  const POLAROID_OFFSETS = [0, 14, -6, 18, -8, 10, -4, 12, -10, 8, -5, 12];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderTimeline() {
    const list = document.getElementById('timeline-list');
    if (!list) return;
    list.innerHTML = '';
    global.ARCHIVE_DATA.TIMELINE_2026.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'timeline-item';
      li.innerHTML = `
        <div class="timeline-num"><span>${item.num}</span><span>·</span><span>${item.date}</span></div>
        <h3>${item.title}</h3>
        <p>${item.body}</p>
      `;
      list.appendChild(li);
    });
  }

  function renderScrapbook() {
    const collage = document.getElementById('scrap-collage');
    if (!collage) return;
    collage.innerHTML = '';
    const items = global.ARCHIVE_DATA.SCRAPBOOK_2026;
    items.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'scrap-tile scrap';
      btn.style.setProperty('--r', item.rot);
      btn.style.setProperty('--i', String(idx + 1));
      btn.innerHTML = `
        <img src="${item.src}" alt="${item.caption}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='assets/fallback-polaroid.svg';">
        <figcaption>${item.caption}</figcaption>
      `;
      btn.addEventListener('click', () => {
        openLightboxWithList(items, idx);
      });
      collage.appendChild(btn);
    });
  }

  function getAllMemories() {
    const custom = global.ARCHIVE_STORAGE.loadCustomPhotos().map((p) => ({
      id: p.id,
      category: 'custom',
      badge: 'ADDED ♥',
      src: p.src,
      caption: p.caption,
      date: p.date || '2026',
      alt: p.caption
    }));
    return custom.concat(global.ARCHIVE_DATA.MEMORIES_2026);
  }

  function renderPolaroidWall() {
    const grid = document.getElementById('polaroid-grid');
    const countLabel = document.getElementById('wall-count-label');
    if (!grid) return;

    const all = getAllMemories();
    const filtered = activePhotoFilter === 'all'
      ? all
      : all.filter((m) => m.category === activePhotoFilter);

    currentGalleryList = filtered;
    grid.innerHTML = '';

    if (countLabel) {
      countLabel.textContent = `${filtered.length} ${filtered.length === 1 ? 'MEMORY' : 'MEMORIES'} · CLICK ANY POLAROID TO EXPAND ↗`;
    }

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.style.gridColumn = '1 / -1';
      empty.style.padding = '36px 24px';
      empty.style.background = 'rgba(255,250,242,0.85)';
      empty.style.border = '1px dashed var(--line)';
      empty.style.textAlign = 'center';
      empty.innerHTML = `
        <p class="hand-note" style="margin:0 0 12px;font-size:1.6rem;">no extra photos pinned yet — add your favourite 2026 moment!</p>
        <button type="button" class="mono-btn primary" id="empty-pin-btn">+ PIN A 2026 PHOTO</button>
      `;
      grid.appendChild(empty);
      const pinBtn = document.getElementById('empty-pin-btn');
      if (pinBtn) {
        pinBtn.addEventListener('click', () => document.getElementById('pin-photo-dialog').showModal());
      }
      return;
    }

    filtered.forEach((item, idx) => {
      const rot = POLAROID_ROTATIONS[idx % POLAROID_ROTATIONS.length];
      const offsetY = POLAROID_OFFSETS[idx % POLAROID_OFFSETS.length];

      const figure = document.createElement('figure');
      figure.className = 'polaroid-card polaroid';
      figure.style.setProperty('--r', `${rot}deg`);
      figure.style.setProperty('--y', `${offsetY}px`);
      figure.style.setProperty('--i', String((idx % 12) + 1));

      const safeCaption = escapeHtml(item.caption);
      const safeAlt = escapeHtml(item.alt || item.caption);
      const safeBadge = escapeHtml(item.badge || '2026');
      const safeDate = escapeHtml(item.date || '2026');

      figure.innerHTML = `
        <button type="button" class="polaroid-trigger" aria-label="View memory: ${safeCaption}">
          <img src="${item.src}" alt="${safeAlt}" loading="lazy" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src='assets/fallback-polaroid.svg';">
          <span class="polaroid-badge">${safeBadge}</span>
        </button>
        <figcaption class="polaroid-meta">
          <span class="polaroid-caption">${safeCaption}</span>
          <span class="polaroid-date">${safeDate}</span>
        </figcaption>
      `;

      figure.querySelector('.polaroid-trigger').addEventListener('click', () => {
        openLightboxWithList(currentGalleryList, idx);
      });
      grid.appendChild(figure);
    });
  }

  function openLightboxWithList(list, idx) {
    const dialog = document.getElementById('memory-lightbox');
    if (!dialog || !list.length) return;
    lightboxList = list;
    lightboxIndex = idx;
    updateLightboxContent();
    if (!dialog.open) dialog.showModal();
  }

  let lightboxList = [];

  function updateLightboxContent() {
    const item = lightboxList[lightboxIndex];
    if (!item) return;
    const img = document.getElementById('lightbox-img');
    const meta = document.getElementById('lightbox-meta');
    const cap = document.getElementById('lightbox-caption');

    if (img) {
      img.onerror = function () {
        this.onerror = null;
        this.src = 'assets/fallback-polaroid.svg';
      };
      img.src = item.src;
      img.alt = item.alt || item.caption;
    }
    if (meta) {
      meta.textContent = `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(lightboxList.length).padStart(2, '0')} · ${item.date || '2026'}`;
    }
    if (cap) cap.textContent = item.caption;
  }

  function stepLightbox(delta) {
    if (!lightboxList.length) return;
    lightboxIndex = (lightboxIndex + delta + lightboxList.length) % lightboxList.length;
    updateLightboxContent();
  }

  // Late-night call slideshow
  function renderCallFrame() {
    const frames = global.ARCHIVE_DATA.CALL_SNAPSHOTS_2026;
    const frame = frames[callIdx];
    if (!frame) return;

    const img = document.getElementById('call-stage-img');
    const counter = document.getElementById('call-counter');
    const caption = document.getElementById('call-caption');

    if (img) {
      img.style.opacity = '0.35';
      setTimeout(() => {
        img.src = frame.src;
        img.style.opacity = '1';
      }, 150);
    }
    if (counter) {
      counter.textContent = `FRAME ${String(callIdx + 1).padStart(2, '0')} / ${String(frames.length).padStart(2, '0')}`;
    }
    if (caption) caption.textContent = frame.caption;
  }

  function startCallAutoplay() {
    if (callTimer) clearInterval(callTimer);
    callTimer = setInterval(() => {
      const frames = global.ARCHIVE_DATA.CALL_SNAPSHOTS_2026;
      callIdx = (callIdx + 1) % frames.length;
      renderCallFrame();
    }, 2800);
  }

  // Seven Things 2026 Gave Us (.reason-stack)
  function renderHighlights() {
    const stack = document.getElementById('highlights-stack');
    if (!stack) return;
    stack.innerHTML = '';
    global.ARCHIVE_DATA.HIGHLIGHTS_2026.forEach((line, idx) => {
      const art = document.createElement('article');
      art.style.setProperty('--n', String(idx + 1));
      art.innerHTML = `
        <b>${String(idx + 1).padStart(2, '0')}</b>
        <span>${line}</span>
        <i aria-hidden="true">♥</i>
      `;
      stack.appendChild(art);
    });
  }

  // Compress uploaded photo via Canvas so it stores safely in localStorage
  function compressImageFile(file, callback) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > h && w > maxDim) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else if (h >= w && h > maxDim) {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        callback(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => callback(ev.target.result);
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function init() {
    renderTimeline();
    renderScrapbook();
    renderPolaroidWall();
    renderHighlights();
    startCallAutoplay();

    // Photo filter pills
    document.querySelectorAll('[data-photo-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activePhotoFilter = btn.dataset.photoFilter || 'all';
        document.querySelectorAll('[data-photo-filter]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderPolaroidWall();
      });
    });

    // Lightbox controls & keyboard navigation
    const lightbox = document.getElementById('memory-lightbox');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');
    const lbClose = document.getElementById('lightbox-close');

    if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
    if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));
    if (lbClose && lightbox) lbClose.addEventListener('click', () => lightbox.close());

    if (lightbox) {
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) lightbox.close();
      });
      lightbox.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
      });
    }

    // Pin a 2026 Photo dialog
    const openPinBtn = document.getElementById('open-pin-photo-btn');
    const pinDialog = document.getElementById('pin-photo-dialog');
    const pinForm = document.getElementById('pin-photo-form');

    if (openPinBtn && pinDialog) {
      openPinBtn.addEventListener('click', () => pinDialog.showModal());
    }

    if (pinForm && pinDialog) {
      pinForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('pin-file-input');
        const capInput = document.getElementById('pin-caption-input');
        const dateInput = document.getElementById('pin-date-input');
        const file = fileInput && fileInput.files && fileInput.files[0];
        if (!file) return;

        compressImageFile(file, (dataUrl) => {
          const ok = global.ARCHIVE_STORAGE.addCustomPhoto({
            id: 'custom-' + Date.now(),
            src: dataUrl,
            caption: (capInput.value || 'a favourite 2026 memory').trim(),
            date: (dateInput.value || 'Dec 2026').trim()
          });
          if (!ok) {
            global.ARCHIVE_APP.showToast('Storage full — try a smaller photo.');
            return;
          }
          pinForm.reset();
          pinDialog.close();
          activePhotoFilter = 'all';
          document.querySelectorAll('[data-photo-filter]').forEach((b) => {
            b.classList.toggle('active', b.dataset.photoFilter === 'all');
          });
          renderPolaroidWall();
          global.ARCHIVE_APP.showToast('Pinned your new 2026 polaroid to the wall ♥');
        });
      });
    }

    // Late-night calls controls
    const callPrev = document.getElementById('call-prev-btn');
    const callNext = document.getElementById('call-next-btn');
    const callPlay = document.getElementById('call-play-btn');

    if (callPrev) {
      callPrev.addEventListener('click', () => {
        const frames = global.ARCHIVE_DATA.CALL_SNAPSHOTS_2026;
        callIdx = (callIdx - 1 + frames.length) % frames.length;
        renderCallFrame();
      });
    }
    if (callNext) {
      callNext.addEventListener('click', () => {
        const frames = global.ARCHIVE_DATA.CALL_SNAPSHOTS_2026;
        callIdx = (callIdx + 1) % frames.length;
        renderCallFrame();
      });
    }
    if (callPlay) {
      callPlay.addEventListener('click', () => {
        callPlaying = !callPlaying;
        if (callPlaying) {
          startCallAutoplay();
          callPlay.textContent = 'PAUSE REWIND';
        } else {
          if (callTimer) clearInterval(callTimer);
          callPlay.textContent = 'PLAY REWIND';
        }
      });
    }
  }

  global.ARCHIVE_REWIND = {
    init
  };
})(window);
