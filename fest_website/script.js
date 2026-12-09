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
    inertScripts.forEach(function (oldScript) {
      const freshScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach(function (attr) {
        freshScript.setAttribute(attr.name, attr.value);
      });
      if (oldScript.textContent) {
        freshScript.textContent = oldScript.textContent;
      }
      oldScript.parentNode.replaceChild(freshScript, oldScript);
    });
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
      const slotId = btn.getAttribute('data-slot');
      const mountEl = document.getElementById('mount-' + slotId);
      const inputEl = document.getElementById('input-' + slotId);
      if (!mountEl || !inputEl) return;

      const html = inputEl.value.trim();
      saveSnippet(slotId, html);
      applySnippetWithScriptExecution(mountEl, html);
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
