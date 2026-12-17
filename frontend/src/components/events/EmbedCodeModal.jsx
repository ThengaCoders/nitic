import { useRef, useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

// Backend that serves widget.js and the public API. Override with VITE_WIDGET_BASE_URL
// (e.g. http://localhost:5000) to test snippets against a local backend.
const WIDGET_BASE_URL = (import.meta.env.VITE_WIDGET_BASE_URL || 'https://nitic.onrender.com').replace(/\/$/, '');

function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getContrastText(hexColor) {
  const match = String(hexColor || '').trim().match(/^#([0-9a-fA-F]{6})$/);
  if (!match) return '#ffffff';
  const hex = match[1];
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65 ? '#111827' : '#ffffff';
}

function buildEmbedSnippet(eventId, { buttonText, buttonColor, buttonSize }) {
  const safeId = eventId || 'YOUR_EVENT_ID';
  const targetId = `event-registration-${safeId}`;
  const cleanText = escapeAttr((buttonText || '').trim() || 'Register Now');
  const cleanColor = escapeAttr((buttonColor || '').trim() || '#2563eb');
  const cleanSize = escapeAttr(buttonSize || 'md');

  return [
    `<div id="${escapeAttr(targetId)}"></div>`,
    '<script',
    `  src="${WIDGET_BASE_URL}/widget/widget.js"`,
    `  data-event-id="${escapeAttr(safeId)}"`,
    `  data-target="${escapeAttr(targetId)}"`,
    `  data-api-base="${WIDGET_BASE_URL}/api/public"`,
    `  data-button-text="${cleanText}"`,
    `  data-button-color="${cleanColor}"`,
    `  data-button-size="${cleanSize}">`,
    '</script>'
  ].join('\n');
}

const SIZE_PREVIEW_CLASSES = {
  sm: 'px-3.5 py-2 text-xs rounded-md',
  md: 'px-5 py-2.5 text-sm rounded-lg',
  lg: 'px-7 py-3.5 text-base rounded-xl'
};

/**
 * Displays customizable embeddable widget code for an event (fest, editor fest, or standalone).
 */
export default function EmbedCodeModal({ isOpen, onClose, event }) {
  const [buttonText, setButtonText] = useState('Register Now');
  const [buttonColor, setButtonColor] = useState('#2563eb');
  const [buttonSize, setButtonSize] = useState('md');
  const [copiedSnippet, setCopiedSnippet] = useState(null);
  const timerRef = useRef(null);

  const snippet = buildEmbedSnippet(event?.id, {
    buttonText,
    buttonColor,
    buttonSize
  });
  const copied = isOpen && copiedSnippet === snippet;

  const handleClose = () => {
    setCopiedSnippet(null);
    onClose();
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(snippet);
      } else {
        const helper = document.createElement('textarea');
        helper.value = snippet;
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      setCopiedSnippet(snippet);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopiedSnippet(null), 2000);
    } catch {
      setCopiedSnippet(null);
    }
  };

  const pickerColor = /^#[0-9a-fA-F]{6}$/.test(buttonColor.trim()) ? buttonColor.trim() : '#2563eb';
  const previewLabel = buttonText.trim() || 'Register Now';

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Embed Registration Widget Code"
      description={
        event?.name
          ? `Customize the register button and paste this snippet for "${event.name}". Clicking the button opens the registration popup.`
          : 'Customize the register button and paste this snippet into your fest website.'
      }
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Button Customization Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-xl bg-slate-50 border border-[#E5EAF1]">
          <div>
            <label className="block text-[11px] font-semibold text-[#374151] mb-1">
              Button Text
            </label>
            <input
              type="text"
              value={buttonText}
              onChange={(e) => setButtonText(e.target.value)}
              placeholder="Register Now"
              className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#374151] mb-1">
              Button Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={pickerColor}
                onChange={(e) => setButtonColor(e.target.value)}
                className="w-8 h-8 p-0.5 bg-white border border-[#D1D5DB] rounded-lg cursor-pointer shrink-0"
                aria-label="Button color picker"
              />
              <input
                type="text"
                value={buttonColor}
                onChange={(e) => setButtonColor(e.target.value)}
                placeholder="#2563eb"
                className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#374151] mb-1">
              Button Size
            </label>
            <div className="grid grid-cols-3 gap-1">
              {[
                { label: 'Small', value: 'sm' },
                { label: 'Medium', value: 'md' },
                { label: 'Large', value: 'lg' }
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setButtonSize(opt.value)}
                  className={`py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    buttonSize === opt.value
                      ? 'bg-[#163B78] text-white border-[#163B78]'
                      : 'bg-white text-[#64748B] border-[#D1D5DB] hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Button Preview */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-white">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Button Preview
          </span>
          <button
            type="button"
            style={{
              backgroundColor: pickerColor,
              color: getContrastText(pickerColor)
            }}
            className={`font-semibold shadow-xs transition-opacity hover:opacity-90 cursor-default ${
              SIZE_PREVIEW_CLASSES[buttonSize] || SIZE_PREVIEW_CLASSES.md
            }`}
          >
            {previewLabel}
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
            <Code2 className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>HTML Snippet</span>
          </span>
          {event?.id && (
            <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-600 truncate max-w-[280px]">
              ID: {event.id}
            </span>
          )}
        </div>

        <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-100 text-xs font-mono overflow-x-auto leading-relaxed border border-slate-800 select-all">
          <code>{snippet}</code>
        </pre>

        <div className="pt-3 border-t border-[#E5EAF1] flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" onClick={handleClose}>
            Close
          </Button>
          <Button
            type="button"
            variant="primary"
            icon={copied ? Check : Copy}
            onClick={handleCopy}
          >
            {copied ? 'Copied!' : 'Copy Code'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
