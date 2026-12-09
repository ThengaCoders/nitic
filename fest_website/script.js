(function () {
  'use strict';

  const STORAGE_PREFIX = 'thenga_tathva_fest_slot_';
  const DEFAULT_TEMPLATE = `<div id="event-registration"></div>
<script
  src="https://nitic.onrender.com/widget/widget.js"
  data-event-id="YOUR_EVENT_ID"
  data-target="event-registration"
  data-api-base="https://nitic.onrender.com/api/public">
</script>`;

  const modal = document.getElementById('html-editor-modal');
  const modalTitle = document.getElementById('modal-title');
  const textarea = document.getElementById('html-editor-textarea');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const cancelModalBtn = document.getElementById('cancel-modal-btn');
  const applyHtmlBtn = document.getElementById('apply-html-btn');
  const insertTemplateBtn = document.getElementById('insert-template-btn');

  let activeSlotId = null;

  function getStoredHtml(slotId) {
    try {
      return localStorage.getItem(STORAGE_PREFIX + slotId) || '';
    } catch (_) {
      return '';
    }
  }

  function setStoredHtml(slotId, html) {
    try {
      if (html) {
        localStorage.setItem(STORAGE_PREFIX + slotId, html);
      } else {
        localStorage.removeItem(STORAGE_PREFIX + slotId);
      }
    } catch (_) {
      // Ignore storage errors if blocked
    }
  }

  /**
   * Builds an isolated srcdoc document so pasted <div ...> + <script ...> embed snippets
   * execute natively per event slot without ID or global script collisions.
   */
  function buildSrcdoc(slotId, innerHtml) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body {
      margin: 0;
      padding: 8px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: transparent;
    }
  </style>
</head>
<body>
${innerHtml}
<script>
  (function () {
    function sendHeight() {
      var h = Math.max(
        document.documentElement ? document.documentElement.scrollHeight : 0,
        document.body ? document.body.scrollHeight : 0,
        160
      );
      window.parent.postMessage({ type: 'fest-slot-resize', slotId: '${slotId}', height: h }, '*');
    }
    window.addEventListener('load', sendHeight);
    if (window.ResizeObserver && document.body) {
      new ResizeObserver(sendHeight).observe(document.body);
    }
    setInterval(sendHeight, 400);
  })();
</script>
</body>
</html>`;
  }

  function renderSlot(slotId) {
    const stage = document.getElementById('stage-' + slotId);
    if (!stage) return;

    const html = getStoredHtml(slotId).trim();
    stage.innerHTML = '';

    if (!html) {
      const placeholder = document.createElement('div');
      placeholder.className = 'widget-placeholder';
      placeholder.textContent = 'No widget HTML yet. Click "Edit Inner HTML" to paste an embed snippet.';
      stage.appendChild(placeholder);
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.className = 'widget-frame';
    iframe.id = 'frame-' + slotId;
    iframe.title = 'Event ' + slotId + ' Registration Widget';
    iframe.srcdoc = buildSrcdoc(slotId, html);
    stage.appendChild(iframe);
  }

  function openEditor(slotId) {
    activeSlotId = slotId;
    modalTitle.textContent = 'Edit Inner HTML — Event ' + slotId;
    const current = getStoredHtml(slotId);
    textarea.value = current || DEFAULT_TEMPLATE;
    modal.classList.remove('hidden');
    textarea.focus();
  }

  function closeEditor() {
    activeSlotId = null;
    modal.classList.add('hidden');
  }

  window.addEventListener('message', function (event) {
    if (!event.data || event.data.type !== 'fest-slot-resize') return;
    const frame = document.getElementById('frame-' + event.data.slotId);
    if (frame && typeof event.data.height === 'number') {
      frame.style.height = Math.max(160, event.data.height + 12) + 'px';
    }
  });

  document.querySelectorAll('.edit-html-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openEditor(btn.getAttribute('data-slot'));
    });
  });

  document.querySelectorAll('.reset-html-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const slotId = btn.getAttribute('data-slot');
      setStoredHtml(slotId, '');
      renderSlot(slotId);
    });
  });

  applyHtmlBtn.addEventListener('click', function () {
    if (!activeSlotId) return;
    const value = textarea.value.trim();
    setStoredHtml(activeSlotId, value);
    renderSlot(activeSlotId);
    closeEditor();
  });

  insertTemplateBtn.addEventListener('click', function () {
    textarea.value = DEFAULT_TEMPLATE;
    textarea.focus();
  });

  closeModalBtn.addEventListener('click', closeEditor);
  cancelModalBtn.addEventListener('click', closeEditor);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeEditor();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeEditor();
    }
  });

  ['1', '2', '3'].forEach(renderSlot);
})();
