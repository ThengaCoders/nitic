import { useRef, useState } from 'react';
import { Check, Code2, Copy } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const WIDGET_BASE_URL = 'https://nitic.onrender.com';

function buildEmbedSnippet(eventId) {
  const safeId = eventId || 'YOUR_EVENT_ID';
  return [
    '<div id="event-registration"></div>',
    '<script',
    `  src="${WIDGET_BASE_URL}/widget/widget.js"`,
    `  data-event-id="${safeId}"`,
    '  data-target="event-registration"',
    `  data-api-base="${WIDGET_BASE_URL}/api/public">`,
    '</script>'
  ].join('\n');
}

/**
 * Displays the embeddable registration widget HTML snippet for an event with one-click copy.
 */
export default function EmbedCodeModal({ isOpen, onClose, event }) {
  const [copiedSnippet, setCopiedSnippet] = useState(null);
  const timerRef = useRef(null);

  const snippet = buildEmbedSnippet(event?.id);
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Embed Registration Widget Code"
      description={
        event?.name
          ? `Paste this HTML snippet into your fest website to embed registration for "${event.name}".`
          : 'Paste this HTML snippet into your fest website to embed the event registration widget.'
      }
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#111827]">
            <Code2 className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>HTML Snippet</span>
          </span>
          {event?.id && (
            <span className="font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-slate-600 truncate max-w-[260px]">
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
