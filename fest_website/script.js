(function () {
  'use strict';

  const STORAGE_PREFIX = 'thenga_tathva_snippet_';

  function getSavedSnippet(slotId) {
    try {
      return localStorage.getItem(STORAGE_PREFIX + slotId) || '';
    } catch {
      return '';
    }
  }

  function saveSnippet(slotId, html) {
    try {
      if (html) {
        localStorage.setItem(STORAGE_PREFIX + slotId, html);
      } else {
        localStorage.removeItem(STORAGE_PREFIX + slotId);
      }
    } catch {
      // Ignore storage failures
    }
  }

  function cleanupExistingMount(mountEl) {
    mountEl.querySelectorAll('*').forEach(function (node) {
      if (typeof node.__niticDestroy === 'function') {
        node.__niticDestroy();
      }
    });
  }

  function hasRenderedWidget(mountEl) {
    const nodes = mountEl.querySelectorAll('*');
    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      if (node.tagName === 'SCRIPT') continue;
      if (node.shadowRoot && node.shadowRoot.innerHTML.trim()) return true;
      if (node.innerHTML && node.innerHTML.trim()) return true;
    }
    return false;
  }

  /**
   * Test-only helper:
   * Browsers do not execute <script> tags inserted via element.innerHTML.
   * This clones and replaces inserted <script> elements so pasted snippets
   * run as-is without requiring any changes to the snippet or widget.js.
   */
  function applySnippetWithScriptExecution(mountEl, rawHtml) {
    cleanupExistingMount(mountEl);
    mountEl.innerHTML = '';

    const trimmed = (rawHtml || '').trim();
    if (!trimmed) {
      const empty = document.createElement('span');
      empty.className = 'mount-empty';
      empty.textContent = 'No snippet applied yet.';
      mountEl.appendChild(empty);
      return;
    }

    mountEl.innerHTML = trimmed;

    const inertScripts = Array.from(mountEl.querySelectorAll('script'));
    if (inertScripts.length === 0) {
      return;
    }

    const statusEl = document.createElement('span');
    statusEl.className = 'mount-status';
    statusEl.textContent = 'Loading widget...';
    mountEl.appendChild(statusEl);

    inertScripts.forEach(function (oldScript) {
      const freshScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach(function (attr) {
        freshScript.setAttribute(attr.name, attr.value);
      });
      if (oldScript.textContent) {
        freshScript.textContent = oldScript.textContent;
      }

      const src = freshScript.getAttribute('src');
      if (src) {
        freshScript.addEventListener('load', function () {
          if (statusEl.parentNode) statusEl.parentNode.removeChild(statusEl);
          if (window.EventRegistrationWidget && typeof window.EventRegistrationWidget._autoInit === 'function') {
            window.EventRegistrationWidget._autoInit(freshScript);
          }
          if (!hasRenderedWidget(mountEl)) {
            const errEl = document.createElement('div');
            errEl.className = 'mount-error';
            errEl.textContent = 'Widget script loaded, but no button rendered. Check data-event-id / data-target or ensure the latest widget.js is deployed.';
            mountEl.appendChild(errEl);
          }
        });
        freshScript.addEventListener('error', function () {
          if (statusEl.parentNode) statusEl.parentNode.removeChild(statusEl);
          const errEl = document.createElement('div');
          errEl.className = 'mount-error';
          errEl.textContent = 'Failed to load widget script from: ' + src;
          mountEl.appendChild(errEl);
        });
      } else if (statusEl.parentNode) {
        statusEl.parentNode.removeChild(statusEl);
      }

      oldScript.parentNode.replaceChild(freshScript, oldScript);
    });
  }

  function applySlotFromInput(slotId) {
    const mountEl = document.getElementById('mount-' + slotId);
    const inputEl = document.getElementById('input-' + slotId);
    if (!mountEl || !inputEl) return;

    const html = inputEl.value.trim();
    saveSnippet(slotId, html);
    applySnippetWithScriptExecution(mountEl, html);
  }

  function renderSlot(slotId) {
    const mountEl = document.getElementById('mount-' + slotId);
    const inputEl = document.getElementById('input-' + slotId);
    if (!mountEl || !inputEl) return;

    const saved = getSavedSnippet(slotId);
    inputEl.value = saved;
    applySnippetWithScriptExecution(mountEl, saved);
  }

  document.querySelectorAll('.apply-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      applySlotFromInput(btn.getAttribute('data-slot'));
    });
  });

  ['1', '2', '3'].forEach(function (slotId) {
    const inputEl = document.getElementById('input-' + slotId);
    if (!inputEl) return;
    inputEl.addEventListener('paste', function () {
      setTimeout(function () {
        applySlotFromInput(slotId);
      }, 0);
    });
  });

  document.querySelectorAll('.clear-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const slotId = btn.getAttribute('data-slot');
      const mountEl = document.getElementById('mount-' + slotId);
      const inputEl = document.getElementById('input-' + slotId);
      if (!mountEl || !inputEl) return;

      inputEl.value = '';
      saveSnippet(slotId, '');
      applySnippetWithScriptExecution(mountEl, '');
    });
  });

  ['1', '2', '3'].forEach(renderSlot);
})();
