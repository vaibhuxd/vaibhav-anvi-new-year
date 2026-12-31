/* ==========================================================================
   Sealed Envelope Storage, Obfuscation & Cross-Device Code Exchange
   Ensures sealed answers stay hidden from casual peeking before midnight
   ========================================================================== */

(function (global) {
  const STORAGE_KEY = 'anvilicious_ny2027_vault_v1';
  const PHOTOS_KEY = 'anvilicious_ny2027_custom_photos_v1';
  const SALT = 'A-heart-V-2027-midnight-seal';

  function defaultState() {
    return {
      drafts: {
        vaibhav: {},
        anvi: {}
      },
      // Sealed envelopes store an encoded blob so raw answers aren't exposed directly
      sealed: {
        vaibhav: null, // { blob: string, count: number, sealedIds: string[], updatedAt: number }
        anvi: null
      },
      midnightOpened: false
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return {
        drafts: {
          vaibhav: (parsed.drafts && parsed.drafts.vaibhav) || {},
          anvi: (parsed.drafts && parsed.drafts.anvi) || {}
        },
        sealed: {
          vaibhav: (parsed.sealed && parsed.sealed.vaibhav) || null,
          anvi: (parsed.sealed && parsed.sealed.anvi) || null
        },
        midnightOpened: Boolean(parsed.midnightOpened)
      };
    } catch {
      return defaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn('Could not persist vault state:', err);
    }
  }

  // UTF-8 safe reversible cipher + Base64 so answers are not plaintext in localStorage or share codes
  function encodePayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    const keyBytes = new TextEncoder().encode(SALT);
    const xored = new Uint8Array(bytes.length);
    for (let i = 0; i < bytes.length; i++) {
      xored[i] = bytes[i] ^ keyBytes[i % keyBytes.length];
    }
    let binary = '';
    for (let i = 0; i < xored.length; i++) {
      binary += String.fromCharCode(xored[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodePayload(token) {
    try {
      let b64 = token.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const binary = atob(b64);
      const xored = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        xored[i] = binary.charCodeAt(i);
      }
      const keyBytes = new TextEncoder().encode(SALT);
      const bytes = new Uint8Array(xored.length);
      for (let i = 0; i < xored.length; i++) {
        bytes[i] = xored[i] ^ keyBytes[i % keyBytes.length];
      }
      const json = new TextDecoder().decode(bytes);
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function getDrafts(person) {
    const state = loadState();
    return state.drafts[person] || {};
  }

  function saveDraft(person, promptId, text) {
    const state = loadState();
    const cleaned = text || '';
    if (cleaned.trim()) {
      state.drafts[person][promptId] = cleaned;
    } else {
      delete state.drafts[person][promptId];
    }
    saveState(state);
    return state;
  }

  function getSealedMeta(person) {
    const state = loadState();
    const rec = state.sealed[person];
    if (!rec) {
      return { count: 0, sealedIds: [], updatedAt: null, hasEnvelope: false };
    }
    return {
      count: rec.count || 0,
      sealedIds: Array.isArray(rec.sealedIds) ? rec.sealedIds : [],
      updatedAt: rec.updatedAt || null,
      hasEnvelope: (rec.count || 0) > 0
    };
  }

  // Moves all non-empty drafts for `person` into their sealed wax envelope and removes them from plaintext drafts
  function sealDrafts(person) {
    const state = loadState();
    const drafts = state.drafts[person] || {};
    const existing = state.sealed[person] ? decodePayload(state.sealed[person].blob) || {} : {};

    let newlySealed = 0;
    Object.keys(drafts).forEach((id) => {
      const val = (drafts[id] || '').trim();
      if (val) {
        existing[id] = val;
        delete drafts[id];
        newlySealed++;
      }
    });

    const sealedIds = Object.keys(existing).filter((k) => Boolean((existing[k] || '').trim()));
    if (sealedIds.length === 0) {
      return { newlySealed: 0, totalSealed: 0 };
    }

    state.drafts[person] = drafts;
    state.sealed[person] = {
      blob: encodePayload(existing),
      count: sealedIds.length,
      sealedIds,
      updatedAt: Date.now()
    };
    saveState(state);
    return { newlySealed, totalSealed: sealedIds.length };
  }

  // ONLY invoked by the Midnight Reveal renderer once countdown has actually reached midnight!
  function unlockAnswersAtMidnight(person, isMidnightUnlocked) {
    if (!isMidnightUnlocked) {
      return null;
    }
    const state = loadState();
    const sealedAnswers = state.sealed[person] ? decodePayload(state.sealed[person].blob) || {} : {};
    // Also merge any unsealed drafts written before/at midnight so no love note is ever lost
    const draftAnswers = state.drafts[person] || {};
    const merged = Object.assign({}, draftAnswers, sealedAnswers);
    return merged;
  }

  function isMidnightBookletOpened() {
    return loadState().midnightOpened;
  }

  function setMidnightBookletOpened(val) {
    const state = loadState();
    state.midnightOpened = Boolean(val);
    saveState(state);
  }

  // Cross-device shareable sealed code: VAIBHAV-SEALED::<token> or ANVI-SEALED::<token>
  function exportSealedCode(person) {
    const state = loadState();
    const rec = state.sealed[person];
    if (!rec || !rec.blob || !rec.count) return '';
    const prefix = person === 'vaibhav' ? 'VAIBHAV-SEALED' : 'ANVI-SEALED';
    return `${prefix}::${rec.blob}`;
  }

  function importSealedCode(rawCode) {
    const trimmed = (rawCode || '').trim();
    const match = trimmed.match(/^(VAIBHAV|ANVI)-SEALED::([A-Za-z0-9\-_]+)$/);
    if (!match) {
      return { ok: false, error: 'That does not look like a valid sealed envelope code.' };
    }
    const person = match[1].toLowerCase();
    const token = match[2];
    const decoded = decodePayload(token);
    if (!decoded || typeof decoded !== 'object') {
      return { ok: false, error: 'Could not read that sealed envelope — check that the whole code was copied.' };
    }
    const sealedIds = Object.keys(decoded).filter((k) => typeof decoded[k] === 'string' && decoded[k].trim());
    if (sealedIds.length === 0) {
      return { ok: false, error: 'That sealed envelope did not contain any answers.' };
    }
    const state = loadState();
    const existing = state.sealed[person] ? decodePayload(state.sealed[person].blob) || {} : {};
    const merged = Object.assign({}, existing, decoded);
    const mergedIds = Object.keys(merged).filter((k) => typeof merged[k] === 'string' && merged[k].trim());

    state.sealed[person] = {
      blob: encodePayload(merged),
      count: mergedIds.length,
      sealedIds: mergedIds,
      updatedAt: Date.now()
    };
    saveState(state);
    return {
      ok: true,
      person,
      count: mergedIds.length
    };
  }

  // Custom user-pinned 2026 photos
  function loadCustomPhotos() {
    try {
      const raw = localStorage.getItem(PHOTOS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function addCustomPhoto(photoObj) {
    const photos = loadCustomPhotos();
    photos.unshift(photoObj);
    try {
      localStorage.setItem(PHOTOS_KEY, JSON.stringify(photos.slice(0, 18)));
      return true;
    } catch {
      return false;
    }
  }

  global.ARCHIVE_STORAGE = {
    getDrafts,
    saveDraft,
    getSealedMeta,
    sealDrafts,
    unlockAnswersAtMidnight,
    isMidnightBookletOpened,
    setMidnightBookletOpened,
    exportSealedCode,
    importSealedCode,
    loadCustomPhotos,
    addCustomPhoto
  };
})(window);
