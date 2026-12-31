/* ==========================================================================
   Midnight Vault & Keepsake Reveal Booklet Controller
   Keeps all answers strictly hidden until 00:00:00 on January 1
   ========================================================================== */

(function (global) {
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function updateLockedEnvelopes() {
    const vSealed = global.ARCHIVE_STORAGE.getSealedMeta('vaibhav');
    const aSealed = global.ARCHIVE_STORAGE.getSealedMeta('anvi');
    const vDrafts = Object.keys(global.ARCHIVE_STORAGE.getDrafts('vaibhav')).length;
    const aDrafts = Object.keys(global.ARCHIVE_STORAGE.getDrafts('anvi')).length;

    const vStatus = document.getElementById('vault-status-vaibhav');
    const aStatus = document.getElementById('vault-status-anvi');
    const vHint = document.getElementById('vault-hint-vaibhav');
    const aHint = document.getElementById('vault-hint-anvi');
    const vSealBtn = document.getElementById('vault-seal-vaibhav');
    const aSealBtn = document.getElementById('vault-seal-anvi');

    if (vStatus) {
      if (vSealed.count > 0) {
        vStatus.textContent = `WAX-SEALED · ${vSealed.count} OF 10 LOCKED ♥`;
      } else if (vDrafts > 0) {
        vStatus.textContent = `${vDrafts} DRAFT${vDrafts === 1 ? '' : 'S'} IN PROGRESS — NOT SEALED YET`;
      } else {
        vStatus.textContent = 'WAITING FOR VAIBHAV TO WRITE';
      }
    }
    if (vHint) {
      vHint.textContent = vSealed.count > 0
        ? 'tucked safely behind crimson wax for Anvi'
        : 'truths & dares written for Anvi';
    }
    if (vSealBtn) vSealBtn.classList.toggle('empty-seal', vSealed.count === 0);

    if (aStatus) {
      if (aSealed.count > 0) {
        aStatus.textContent = `WAX-SEALED · ${aSealed.count} OF 10 LOCKED ♥`;
      } else if (aDrafts > 0) {
        aStatus.textContent = `${aDrafts} DRAFT${aDrafts === 1 ? '' : 'S'} IN PROGRESS — NOT SEALED YET`;
      } else {
        aStatus.textContent = 'WAITING FOR ANVI TO WRITE';
      }
    }
    if (aHint) {
      aHint.textContent = aSealed.count > 0
        ? 'tucked safely behind crimson wax for Vaibhav'
        : 'truths & dares written for Vaibhav';
    }
    if (aSealBtn) aSealBtn.classList.toggle('empty-seal', aSealed.count === 0);
  }

  function renderKeepsakeBooklet() {
    const status = global.ARCHIVE_COUNTDOWN.getStatus();
    if (!status.isUnlocked) return;

    const vAnswers = global.ARCHIVE_STORAGE.unlockAnswersAtMidnight('vaibhav', global.ARCHIVE_COUNTDOWN.getStatus().isUnlocked) || {};
    const aAnswers = global.ARCHIVE_STORAGE.unlockAnswersAtMidnight('anvi', global.ARCHIVE_COUNTDOWN.getStatus().isUnlocked) || {};

    const pairsContainer = document.getElementById('reveal-pairs');
    const clausesList = document.getElementById('amendment-clauses');
    if (!pairsContainer) return;

    const topics = global.ARCHIVE_DATA.PAIR_TOPICS;
    const vPrompts = global.ARCHIVE_DATA.PROMPTS.vaibhav;
    const aPrompts = global.ARCHIVE_DATA.PROMPTS.anvi;

    pairsContainer.innerHTML = '';
    topics.forEach((topic, idx) => {
      const vp = vPrompts[idx];
      const ap = aPrompts[idx];
      const vText = (vAnswers[topic.id] || '').trim();
      const aText = (aAnswers[topic.id] || '').trim();

      const card = document.createElement('article');
      card.className = 'reveal-pair-card';
      card.innerHTML = `
        <div class="reveal-pair-meta">
          <span class="prompt-badge ${topic.kind}">${topic.label}</span>
          <span class="reveal-pair-topic">${escapeHtml(topic.topic)}</span>
          <span class="prompt-tag">${escapeHtml(topic.tag)}</span>
        </div>
        <div class="reveal-columns">
          <div class="reveal-answer-col">
            <div class="reveal-col-head">
              <span class="reveal-col-wax" aria-hidden="true">V</span>
              <span class="reveal-col-label">VAIBHAV ABOUT ANVI</span>
            </div>
            <p class="reveal-col-prompt">${escapeHtml(vp.plainQuestion)}</p>
            ${vText
              ? `<p class="reveal-col-text">${escapeHtml(vText)}</p>`
              : `<p class="reveal-col-empty">Saved for a midnight whisper in person ♥</p>`}
          </div>
          <div class="reveal-answer-col">
            <div class="reveal-col-head">
              <span class="reveal-col-wax anvi" aria-hidden="true">A</span>
              <span class="reveal-col-label">ANVI ABOUT VAIBHAV</span>
            </div>
            <p class="reveal-col-prompt">${escapeHtml(ap.plainQuestion)}</p>
            ${aText
              ? `<p class="reveal-col-text">${escapeHtml(aText)}</p>`
              : `<p class="reveal-col-empty">Saved for a midnight whisper in person ♥</p>`}
          </div>
        </div>
      `;
      pairsContainer.appendChild(card);
    });

    // Populate the 2027 Marriage Contract Amendment from Dare 01 (q08)!
    if (clausesList) {
      const vClause = (vAnswers.q08 || '').trim() || 'Vaibhav reserves the right to supply unlimited surprise hugs and steal at least two fries in 2027.';
      const aClause = (aAnswers.q08 || '').trim() || 'Anvi reserves the right to unlimited forehead kisses, late-night calls, and priority emergency cuddles in 2027.';
      clausesList.innerHTML = `
        <li><strong>Vaibhav’s 2027 Clause:</strong> ${escapeHtml(vClause)}</li>
        <li><strong>Anvi’s 2027 Clause:</strong> ${escapeHtml(aClause)}</li>
      `;
    }
  }

  function refresh() {
    const status = global.ARCHIVE_COUNTDOWN.getStatus();
    const lockedView = document.getElementById('vault-locked-view');
    const unlockGate = document.getElementById('midnight-unlock-gate');
    const booklet = document.getElementById('keepsake-booklet');
    const vaultEyebrow = document.getElementById('vault-eyebrow');
    const vaultHeading = document.getElementById('vault-heading');
    const vaultSub = document.getElementById('vault-subcopy');

    updateLockedEnvelopes();

    if (!status.isUnlocked) {
      enforceLock();
      return;
    }

    // Midnight has arrived!
    if (vaultEyebrow) vaultEyebrow.textContent = `01.01.${status.newYearNumber} · HAPPY NEW YEAR`;
    if (vaultHeading) vaultHeading.innerHTML = `Happy ${status.newYearNumber}, <em>Vaibhav &amp; Anvi.</em>`;
    if (vaultSub) {
      vaultSub.textContent = 'The clock struck midnight and both crimson wax seals are unlocked. Read every truth, confession, and dare together.';
    }

    if (lockedView) lockedView.hidden = true;

    const alreadyOpened = global.ARCHIVE_STORAGE.isMidnightBookletOpened();
    if (alreadyOpened) {
      if (unlockGate) { unlockGate.hidden = true; unlockGate.style.display = 'none'; }
      if (booklet) { booklet.hidden = false; booklet.style.display = ''; }
      renderKeepsakeBooklet();
    } else {
      if (unlockGate) { unlockGate.hidden = false; unlockGate.style.display = ''; }
      if (booklet) { booklet.hidden = true; booklet.style.display = 'none'; }
    }
  }

  // HARD LOCK ENFORCER: before real midnight, nothing revealing may exist or be visible.
  function enforceLock() {
    if (global.ARCHIVE_COUNTDOWN.getStatus().isUnlocked) return;
    const lockedView = document.getElementById('vault-locked-view');
    const unlockGate = document.getElementById('midnight-unlock-gate');
    const booklet = document.getElementById('keepsake-booklet');
    const pairs = document.getElementById('reveal-pairs');
    const clauses = document.getElementById('amendment-clauses');
    const banner = document.getElementById('midnight-live-banner');
    if (lockedView) { lockedView.hidden = false; lockedView.style.display = ''; }
    if (unlockGate) { unlockGate.hidden = true; unlockGate.style.display = 'none'; }
    if (booklet) { booklet.hidden = true; booklet.style.display = 'none'; }
    if (pairs && pairs.innerHTML) pairs.innerHTML = '';
    if (clauses && clauses.innerHTML) clauses.innerHTML = '';
    if (banner) banner.classList.remove('show');
    if (global.ARCHIVE_STORAGE.isMidnightBookletOpened()) {
      global.ARCHIVE_STORAGE.setMidnightBookletOpened(false);
    }
  }

  function openBookletCeremony() {
    const status = global.ARCHIVE_COUNTDOWN.getStatus();
    if (!status.isUnlocked) { enforceLock(); return; }

    global.ARCHIVE_STORAGE.setMidnightBookletOpened(true);
    if (global.ARCHIVE_AUDIO) {
      global.ARCHIVE_AUDIO.playMidnightFanfare();
    }
    refresh();
    const booklet = document.getElementById('keepsake-booklet');
    if (booklet) {
      booklet.classList.add('card-enter');
      booklet.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    global.ARCHIVE_APP.showToast(`Happy New Year ${status.newYearNumber}, Vaibhav & Anvi ♥`);
  }

  function downloadKeepsakeText() {
    const status = global.ARCHIVE_COUNTDOWN.getStatus();
    if (!status.isUnlocked) return;
    const vAnswers = global.ARCHIVE_STORAGE.unlockAnswersAtMidnight('vaibhav', global.ARCHIVE_COUNTDOWN.getStatus().isUnlocked) || {};
    const aAnswers = global.ARCHIVE_STORAGE.unlockAnswersAtMidnight('anvi', global.ARCHIVE_COUNTDOWN.getStatus().isUnlocked) || {};
    const topics = global.ARCHIVE_DATA.PAIR_TOPICS;
    const vPrompts = global.ARCHIVE_DATA.PROMPTS.vaibhav;
    const aPrompts = global.ARCHIVE_DATA.PROMPTS.anvi;

    const lines = [
      `THE ANVILICIOUS ARCHIVE 02 — NEW YEAR ${status.newYearNumber} KEEPSAKE`,
      `Vaibhav & Anvi · Revealed at Midnight`,
      '====================================================================',
      ''
    ];

    topics.forEach((topic, idx) => {
      lines.push(`${topic.label} — ${topic.topic.toUpperCase()}`);
      lines.push(`  Vaibhav about Anvi (${vPrompts[idx].plainQuestion})`);
      lines.push(`  -> ${(vAnswers[topic.id] || 'Saved for a midnight whisper in person.').trim()}`);
      lines.push('');
      lines.push(`  Anvi about Vaibhav (${aPrompts[idx].plainQuestion})`);
      lines.push(`  -> ${(aAnswers[topic.id] || 'Saved for a midnight whisper in person.').trim()}`);
      lines.push('');
      lines.push('--------------------------------------------------------------------');
      lines.push('');
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vaibhav-and-anvi-new-year-${status.newYearNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    global.ARCHIVE_APP.showToast('Saved your New Year keepsake file ♥');
  }

  function openExchangeDialog(person) {
    const dialog = document.getElementById('exchange-dialog');
    const exportBox = document.getElementById('export-code-box');
    const exportLabel = document.getElementById('export-code-label');
    const importBox = document.getElementById('import-code-box');
    if (!dialog) return;

    const who = person || global.ARCHIVE_DECK.getActivePerson();
    const whoName = who === 'vaibhav' ? 'VAIBHAV' : 'ANVI';
    const code = global.ARCHIVE_STORAGE.exportSealedCode(who);

    if (exportLabel) exportLabel.textContent = `${whoName}'S SEALED ENVELOPE CODE (LOCKED UNTIL MIDNIGHT)`;
    if (exportBox) {
      exportBox.value = code || '';
      exportBox.placeholder = `Press the wax seal on ${whoName}'s deck first to generate a shareable locked code…`;
    }
    if (importBox) importBox.value = '';

    dialog.showModal();
  }

  function init() {
    // Locked wax seal gentle wiggle feedback before midnight
    ['vault-seal-vaibhav', 'vault-seal-anvi'].forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', () => {
        btn.classList.remove('seal-wiggle');
        void btn.offsetWidth;
        btn.classList.add('seal-wiggle');
        global.ARCHIVE_APP.showToast('Patience, love — these crimson seals break at 00:00:00 ♥');
      });
    });

    const breakBtn = document.getElementById('break-midnight-seal-btn');
    if (breakBtn) breakBtn.addEventListener('click', openBookletCeremony);

    const downloadBtn = document.getElementById('download-keepsake-btn');
    if (downloadBtn) downloadBtn.addEventListener('click', downloadKeepsakeText);

    const printBtn = document.getElementById('print-keepsake-btn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    const vaultExchangeBtn = document.getElementById('vault-exchange-btn');
    if (vaultExchangeBtn) {
      vaultExchangeBtn.addEventListener('click', () => openExchangeDialog(global.ARCHIVE_DECK.getActivePerson()));
    }

    // Exchange dialog actions
    const copyCodeBtn = document.getElementById('copy-code-btn');
    const copyLinkBtn = document.getElementById('copy-link-btn');
    const importCodeBtn = document.getElementById('import-code-btn');

    if (copyCodeBtn) {
      copyCodeBtn.addEventListener('click', () => {
        const box = document.getElementById('export-code-box');
        if (!box || !box.value.trim()) {
          global.ARCHIVE_APP.showToast('Seal at least one answer first to copy your code.');
          return;
        }
        navigator.clipboard.writeText(box.value.trim()).then(() => {
          global.ARCHIVE_APP.showToast('Sealed envelope code copied ♥');
        }).catch(() => {
          box.select();
          document.execCommand('copy');
          global.ARCHIVE_APP.showToast('Sealed envelope code copied ♥');
        });
      });
    }

    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', () => {
        const box = document.getElementById('export-code-box');
        if (!box || !box.value.trim()) {
          global.ARCHIVE_APP.showToast('Seal at least one answer first to copy a link.');
          return;
        }
        const url = new URL(window.location.href);
        url.searchParams.set('seal', box.value.trim());
        navigator.clipboard.writeText(url.toString()).then(() => {
          global.ARCHIVE_APP.showToast('Shareable locked link copied! Send it to your partner ♥');
        }).catch(() => {
          global.ARCHIVE_APP.showToast('Copy the sealed code above to send to your partner.');
        });
      });
    }

    if (importCodeBtn) {
      importCodeBtn.addEventListener('click', () => {
        const box = document.getElementById('import-code-box');
        if (!box) return;
        const result = global.ARCHIVE_STORAGE.importSealedCode(box.value);
        if (!result.ok) {
          global.ARCHIVE_APP.showToast(result.error);
          return;
        }
        const who = result.person === 'vaibhav' ? 'Vaibhav' : 'Anvi';
        document.getElementById('exchange-dialog').close();
        refresh();
        global.ARCHIVE_DECK.renderDeck(false);
        global.ARCHIVE_APP.updateGateStatuses();
        global.ARCHIVE_APP.showToast(`${who}'s sealed envelope (${result.count} answers) locked safely into the vault ♥`);
      });
    }

    // Listen for midnight unlock
    global.ARCHIVE_COUNTDOWN.onUnlock((year, isLiveTransition) => {
      refresh();
      global.ARCHIVE_DECK.renderDeck(false);
      if (isLiveTransition) {
        global.ARCHIVE_APP.showToast(`00:00:00 · Happy New Year ${year}! The Midnight Vault is unlocked ♥`);
      }
    });

    refresh();
    enforceLock();
    // Re-enforce on every scroll and every half second until real midnight.
    window.addEventListener('scroll', enforceLock, { passive: true });
    setInterval(enforceLock, 500);
  }

  global.ARCHIVE_VAULT = {
    init,
    refresh,
    openExchangeDialog
  };
})(window);
