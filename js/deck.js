/* ==========================================================================
   Truth & Dare Stationery Deck Controller
   Separate paths for Vaibhav (about Anvi) and Anvi (about Vaibhav)
   ========================================================================== */

(function (global) {
  let activePerson = 'vaibhav'; // 'vaibhav' | 'anvi'
  let activeFilter = 'all';     // 'all' | 'truth' | 'dare'
  let activeIndex = 0;          // index within full 10 prompts

  function partnerOf(person) {
    return person === 'vaibhav' ? 'anvi' : 'vaibhav';
  }

  function cap(name) {
    return name === 'vaibhav' ? 'Vaibhav' : 'Anvi';
  }

  function getPrompts() {
    return global.ARCHIVE_DATA.PROMPTS[activePerson];
  }

  function getFilteredPrompts() {
    const all = getPrompts();
    if (activeFilter === 'all') return all;
    return all.filter((p) => p.kind === activeFilter);
  }

  function updatePersonCopy() {
    const me = cap(activePerson);
    const partner = cap(partnerOf(activePerson));
    const newYear = global.ARCHIVE_COUNTDOWN.getStatus().newYearNumber;

    // Nav badge
    const navLabel = document.getElementById('nav-identity-label');
    if (navLabel) navLabel.textContent = me.toUpperCase();

    // Hero personalization
    const heroEyebrow = document.getElementById('hero-eyebrow');
    const heroHeadline = document.getElementById('hero-headline');
    const heroSub = document.getElementById('hero-subtitle');
    const heroCta = document.getElementById('hero-start-cta');

    if (heroEyebrow) heroEyebrow.textContent = `${me.toUpperCase()}'S EDITION · 31.12.2026`;
    if (heroHeadline) heroHeadline.innerHTML = `For <em>${partner},</em><br>at midnight.`;
    if (heroSub) {
      heroSub.textContent = `Ten truths, dares, and quiet confessions about ${partner} and our year together — sealed behind crimson wax until the very first second of ${newYear}.`;
    }
    if (heroCta) heroCta.textContent = `ANSWER ABOUT ${partner.toUpperCase()} ↓`;

    // Deck header personalization
    const deckEyebrow = document.getElementById('deck-eyebrow');
    const deckHeading = document.getElementById('deck-heading');
    const deckBanner = document.getElementById('deck-partner-banner');
    const sealEyebrow = document.getElementById('seal-panel-eyebrow');
    const handoffBtn = document.getElementById('handoff-partner-btn');
    const shieldWax = document.getElementById('shield-wax-letter');

    if (deckEyebrow) deckEyebrow.textContent = `CHAPTER ONE · ${me.toUpperCase()} ANSWERING ABOUT ${partner.toUpperCase()}`;
    if (deckHeading) deckHeading.innerHTML = `Truths &amp; <em>dares</em><br>about ${partner}.`;
    if (deckBanner) {
      deckBanner.innerHTML = `<span>Not ${me}?</span> <button type="button" id="deck-switch-btn">Switch to ${partner}'s path ↗</button>`;
      const switchBtn = document.getElementById('deck-switch-btn');
      if (switchBtn) {
        switchBtn.addEventListener('click', () => global.ARCHIVE_APP.switchToPerson(partnerOf(activePerson)));
      }
    }
    if (sealEyebrow) sealEyebrow.textContent = `${me.toUpperCase()}'S ENVELOPE`;
    if (handoffBtn) handoffBtn.textContent = `HAND DEVICE TO ${partner.toUpperCase()} →`;
    if (shieldWax) shieldWax.textContent = activePerson === 'vaibhav' ? 'V' : 'A';
  }

  function renderIndexStrip() {
    const strip = document.getElementById('card-index-strip');
    if (!strip) return;

    const filtered = getFilteredPrompts();
    const all = getPrompts();
    const drafts = global.ARCHIVE_STORAGE.getDrafts(activePerson);
    const sealedMeta = global.ARCHIVE_STORAGE.getSealedMeta(activePerson);
    const sealedSet = new Set(sealedMeta.sealedIds);

    strip.innerHTML = '';
    filtered.forEach((prompt) => {
      const realIndex = all.findIndex((p) => p.id === prompt.id);
      const isSealed = sealedSet.has(prompt.id);
      const isDraft = Boolean((drafts[prompt.id] || '').trim());

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'index-dot';
      if (realIndex === activeIndex) btn.classList.add('active');
      if (isSealed) btn.classList.add('sealed');
      else if (isDraft) btn.classList.add('answered');

      const num = String(realIndex + 1).padStart(2, '0');
      const kindMark = prompt.kind === 'dare' ? 'D' : 'T';
      const stateIcon = isSealed ? ' ♥' : (isDraft ? ' ✓' : '');
      btn.innerHTML = `<span>${num}</span><span class="dot-kind">${kindMark}${stateIcon}</span>`;
      btn.title = `${prompt.label}: ${prompt.plainQuestion}`;
      btn.addEventListener('click', () => {
        activeIndex = realIndex;
        renderDeck(true);
      });
      strip.appendChild(btn);
    });
  }

  function renderMiniOverview() {
    const grid = document.getElementById('mini-cards-grid');
    if (!grid) return;

    const filtered = getFilteredPrompts();
    const all = getPrompts();
    const drafts = global.ARCHIVE_STORAGE.getDrafts(activePerson);
    const sealedSet = new Set(global.ARCHIVE_STORAGE.getSealedMeta(activePerson).sealedIds);

    grid.innerHTML = '';
    filtered.forEach((prompt) => {
      const realIndex = all.findIndex((p) => p.id === prompt.id);
      const isSealed = sealedSet.has(prompt.id);
      const isDraft = Boolean((drafts[prompt.id] || '').trim());

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mini-prompt-card';
      if (realIndex === activeIndex) card.classList.add('active');
      if (isSealed) card.classList.add('is-sealed');

      let stateLabel = 'UNANSWERED';
      if (isSealed) stateLabel = 'WAX-SEALED FOR MIDNIGHT ♥';
      else if (isDraft) stateLabel = 'DRAFT SAVED ✓';

      card.innerHTML = `
        <div class="mini-prompt-top">
          <span>${prompt.label}</span>
          <span>${prompt.kind === 'dare' ? '✶ DARE' : 'TRUTH'}</span>
        </div>
        <div class="mini-prompt-title">${prompt.plainQuestion}</div>
        <div class="mini-prompt-state">${stateLabel}</div>
      `;
      card.addEventListener('click', () => {
        activeIndex = realIndex;
        renderDeck(true);
        const sheet = document.getElementById('prompt-sheet');
        if (sheet) sheet.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      grid.appendChild(card);
    });
  }

  function renderActiveCard(animate) {
    const all = getPrompts();
    const prompt = all[activeIndex] || all[0];
    if (!prompt) return;

    const sheet = document.getElementById('prompt-sheet');
    const badge = document.getElementById('prompt-badge');
    const tag = document.getElementById('prompt-tag');
    const questionEl = document.getElementById('prompt-question');
    const nudgeEl = document.getElementById('prompt-nudge');
    const textarea = document.getElementById('answer-textarea');
    const answerWrap = document.getElementById('answer-box-wrap');
    const shield = document.getElementById('sealed-card-shield');
    const shieldCopy = document.getElementById('shield-copy');
    const draftStatus = document.getElementById('draft-status');
    const nextBtn = document.getElementById('next-card-btn');

    if (animate && sheet) {
      sheet.classList.remove('card-enter');
      void sheet.offsetWidth;
      sheet.classList.add('card-enter');
    }

    if (badge) {
      badge.textContent = prompt.label;
      badge.className = `prompt-badge ${prompt.kind}`;
    }
    if (tag) tag.textContent = prompt.tag;
    if (questionEl) questionEl.innerHTML = prompt.questionHtml;
    if (nudgeEl) nudgeEl.textContent = prompt.nudge;

    const drafts = global.ARCHIVE_STORAGE.getDrafts(activePerson);
    const sealedSet = new Set(global.ARCHIVE_STORAGE.getSealedMeta(activePerson).sealedIds);
    const isSealed = sealedSet.has(prompt.id);
    const isMidnight = global.ARCHIVE_COUNTDOWN.getStatus().isUnlocked;

    if (isSealed) {
      if (answerWrap) answerWrap.hidden = true;
      if (shield) shield.hidden = false;
      if (shieldCopy) {
        shieldCopy.textContent = isMidnight
          ? `Midnight has arrived! Head down to the Midnight Vault to read ${cap(activePerson)} & ${cap(partnerOf(activePerson))}'s answers side by side.`
          : `This answer is tucked behind crimson wax inside ${cap(activePerson)}'s envelope — safely hidden until 00:00:00 on January 1.`;
      }
      if (draftStatus) {
        draftStatus.textContent = 'LOCKED BEHIND CRIMSON WAX ♥';
        draftStatus.className = 'draft-status saved';
      }
    } else {
      if (answerWrap) answerWrap.hidden = false;
      if (shield) shield.hidden = true;
      if (textarea) {
        textarea.placeholder = prompt.placeholder;
        textarea.value = drafts[prompt.id] || '';
      }
      const hasVal = Boolean((drafts[prompt.id] || '').trim());
      if (draftStatus) {
        draftStatus.textContent = hasVal ? 'DRAFT SAVED LOCALLY ✓ (PRESS SEAL WHEN READY)' : 'WAITING FOR YOUR INK…';
        draftStatus.className = hasVal ? 'draft-status saved' : 'draft-status';
      }
    }

    const filtered = getFilteredPrompts();
    const posInFiltered = filtered.findIndex((p) => p.id === prompt.id);
    if (nextBtn) {
      const isLast = posInFiltered === filtered.length - 1;
      nextBtn.textContent = isLast ? 'FIRST CARD ↺' : 'SAVE & NEXT →';
    }
  }

  function renderSealSidebar() {
    const all = getPrompts();
    const drafts = global.ARCHIVE_STORAGE.getDrafts(activePerson);
    const sealedMeta = global.ARCHIVE_STORAGE.getSealedMeta(activePerson);
    const sealedSet = new Set(sealedMeta.sealedIds);

    const draftCount = Object.keys(drafts).filter((k) => !sealedSet.has(k) && (drafts[k] || '').trim()).length;
    const totalWritten = draftCount + sealedMeta.count;

    const progressEl = document.getElementById('deck-progress-label');
    const statDrafts = document.getElementById('stat-drafts');
    const statSealed = document.getElementById('stat-sealed');
    const sealBtn = document.getElementById('seal-envelope-btn');
    const sealBtnText = document.getElementById('seal-btn-text');
    const sealTitle = document.getElementById('seal-panel-title');
    const sealNote = document.getElementById('seal-panel-note');

    if (progressEl) progressEl.textContent = `${totalWritten} OF ${all.length} WRITTEN`;
    if (statDrafts) statDrafts.textContent = String(draftCount);
    if (statSealed) statSealed.textContent = `${sealedMeta.count} / ${all.length}`;

    if (sealBtn && sealBtnText) {
      if (draftCount > 0) {
        sealBtn.disabled = false;
        sealBtnText.textContent = `SEAL ${draftCount} ANSWER${draftCount === 1 ? '' : 'S'} WITH WAX`;
      } else if (sealedMeta.count === all.length) {
        sealBtn.disabled = true;
        sealBtnText.textContent = `ALL ${all.length} ANSWERS SEALED ♥`;
      } else {
        sealBtn.disabled = true;
        sealBtnText.textContent = 'WRITE AN ANSWER TO SEAL';
      }
    }

    if (sealTitle) {
      if (sealedMeta.count === all.length) {
        sealTitle.textContent = `${cap(activePerson)}'s envelope is sealed ♥`;
      } else if (draftCount > 0) {
        sealTitle.textContent = 'Lock these behind crimson wax?';
      } else {
        sealTitle.textContent = 'Ready to seal your words?';
      }
    }

    if (sealNote) {
      if (sealedMeta.count === all.length) {
        sealNote.textContent = `all ${all.length} answers are safe from peeking until midnight — now hand it to ${cap(partnerOf(activePerson))}!`;
      } else {
        sealNote.textContent = 'once sealed, your answers disappear from this screen and stay hidden until midnight.';
      }
    }
  }

  function renderDeck(animateCard) {
    renderIndexStrip();
    renderActiveCard(Boolean(animateCard));
    renderSealSidebar();
    renderMiniOverview();
  }

  function stepCard(delta) {
    const filtered = getFilteredPrompts();
    const all = getPrompts();
    if (!filtered.length) return;
    const currentId = (all[activeIndex] || all[0]).id;
    let pos = filtered.findIndex((p) => p.id === currentId);
    if (pos === -1) pos = 0;
    const nextPos = (pos + delta + filtered.length) % filtered.length;
    const targetId = filtered[nextPos].id;
    activeIndex = all.findIndex((p) => p.id === targetId);
    renderDeck(true);
  }

  function drawRandomCard() {
    const filtered = getFilteredPrompts();
    const all = getPrompts();
    const drafts = global.ARCHIVE_STORAGE.getDrafts(activePerson);
    const sealedSet = new Set(global.ARCHIVE_STORAGE.getSealedMeta(activePerson).sealedIds);

    // Prefer unanswered cards first, excluding current card if possible
    const currentId = (all[activeIndex] || all[0]).id;
    let pool = filtered.filter((p) => p.id !== currentId && !sealedSet.has(p.id) && !(drafts[p.id] || '').trim());
    if (!pool.length) {
      pool = filtered.filter((p) => p.id !== currentId);
    }
    if (!pool.length) return;

    const pick = pool[Math.floor(Math.random() * pool.length)];
    activeIndex = all.findIndex((p) => p.id === pick.id);
    renderDeck(true);
    global.ARCHIVE_APP.showToast(`Drew ${pick.label} — ${pick.kind === 'dare' ? 'New Year Dare!' : 'Truth Card'}`);
  }

  function handleSealClick() {
    const res = global.ARCHIVE_STORAGE.sealDrafts(activePerson);
    if (res.newlySealed === 0) {
      global.ARCHIVE_APP.showToast('Write at least one answer before pressing the wax seal.');
      return;
    }

    if (global.ARCHIVE_AUDIO) {
      global.ARCHIVE_AUDIO.playSealChime();
    }

    renderDeck(true);
    global.ARCHIVE_VAULT.refresh();
    global.ARCHIVE_APP.updateGateStatuses();

    const me = cap(activePerson);
    const partner = cap(partnerOf(activePerson));
    global.ARCHIVE_APP.showToast(
      `${me}'s ${res.newlySealed} answer${res.newlySealed === 1 ? '' : 's'} sealed behind crimson wax! Safe to hand to ${partner} ♥`
    );
  }

  function setPerson(person) {
    activePerson = person === 'anvi' ? 'anvi' : 'vaibhav';
    activeFilter = 'all';

    // Reset filter UI pills
    document.querySelectorAll('[data-deck-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.deckFilter === 'all');
    });

    // Jump to first unsealed prompt for convenience
    const all = getPrompts();
    const sealedSet = new Set(global.ARCHIVE_STORAGE.getSealedMeta(activePerson).sealedIds);
    const firstOpen = all.findIndex((p) => !sealedSet.has(p.id));
    activeIndex = firstOpen === -1 ? 0 : firstOpen;

    updatePersonCopy();
    renderDeck(true);
  }

  function getActivePerson() {
    return activePerson;
  }

  function init() {
    // Filter tabs
    document.querySelectorAll('[data-deck-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.deckFilter || 'all';
        document.querySelectorAll('[data-deck-filter]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        const filtered = getFilteredPrompts();
        const all = getPrompts();
        if (filtered.length && !filtered.some((p) => p.id === all[activeIndex].id)) {
          activeIndex = all.findIndex((p) => p.id === filtered[0].id);
        }
        renderDeck(true);
      });
    });

    // Auto-save textarea drafts
    const textarea = document.getElementById('answer-textarea');
    if (textarea) {
      textarea.addEventListener('input', () => {
        const prompt = getPrompts()[activeIndex];
        if (!prompt) return;
        global.ARCHIVE_STORAGE.saveDraft(activePerson, prompt.id, textarea.value);
        const draftStatus = document.getElementById('draft-status');
        if (draftStatus) {
          const hasText = Boolean(textarea.value.trim());
          draftStatus.textContent = hasText ? 'DRAFT SAVED LOCALLY ✓ (PRESS SEAL WHEN READY)' : 'WAITING FOR YOUR INK…';
          draftStatus.className = hasText ? 'draft-status saved' : 'draft-status';
        }
        renderIndexStrip();
        renderSealSidebar();
        renderMiniOverview();
        global.ARCHIVE_VAULT.refresh();
        global.ARCHIVE_APP.updateGateStatuses();
      });
    }

    // Navigation & Ceremony buttons
    const prevBtn = document.getElementById('prev-card-btn');
    const nextBtn = document.getElementById('next-card-btn');
    const randomBtn = document.getElementById('draw-random-btn');
    const sealBtn = document.getElementById('seal-envelope-btn');
    const handoffBtn = document.getElementById('handoff-partner-btn');
    const openExchangeBtn = document.getElementById('open-exchange-btn');

    if (prevBtn) prevBtn.addEventListener('click', () => stepCard(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepCard(1));
    if (randomBtn) randomBtn.addEventListener('click', drawRandomCard);
    if (sealBtn) sealBtn.addEventListener('click', handleSealClick);
    if (handoffBtn) {
      handoffBtn.addEventListener('click', () => {
        global.ARCHIVE_APP.switchToPerson(partnerOf(activePerson));
      });
    }
    if (openExchangeBtn) {
      openExchangeBtn.addEventListener('click', () => {
        global.ARCHIVE_VAULT.openExchangeDialog(activePerson);
      });
    }
  }

  global.ARCHIVE_DECK = {
    init,
    setPerson,
    getActivePerson,
    renderDeck
  };
})(window);
