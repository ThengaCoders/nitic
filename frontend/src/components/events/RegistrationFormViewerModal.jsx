import { Lock, ClipboardList, Info } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import {
  DEFAULT_PARTICIPANT_FIELDS,
  REGISTRATION_FIELD_TYPE,
  REGISTRATION_FIELD_TYPE_OPTIONS
} from '../../utils/constants';

const FIELD_TYPE_LABELS = Object.fromEntries(
  REGISTRATION_FIELD_TYPE_OPTIONS.map((opt) => [opt.value, opt.label])
);

const PREVIEW_INPUT_CLASS =
  'w-full px-3 py-2 text-xs bg-slate-50 border border-[#E5EAF1] rounded-lg text-slate-500 cursor-not-allowed';

function renderFieldPreviewControl(field) {
  switch (field.type) {
    case REGISTRATION_FIELD_TYPE.NUMBER:
      return <input type="number" disabled placeholder="Enter a number" className={PREVIEW_INPUT_CLASS} />;

    case REGISTRATION_FIELD_TYPE.EMAIL:
      return <input type="email" disabled placeholder="e.g. participant@example.com" className={PREVIEW_INPUT_CLASS} />;

    case REGISTRATION_FIELD_TYPE.PHONE:
      return <input type="tel" disabled placeholder="e.g. +91 98450 12345" className={PREVIEW_INPUT_CLASS} />;

    case REGISTRATION_FIELD_TYPE.URL:
      return <input type="url" disabled placeholder="https://example.com" className={PREVIEW_INPUT_CLASS} />;

    case REGISTRATION_FIELD_TYPE.DATE:
      return <input type="date" disabled className={PREVIEW_INPUT_CLASS} />;

    case REGISTRATION_FIELD_TYPE.BOOLEAN:
      return (
        <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-not-allowed">
          <input type="checkbox" disabled className="w-4 h-4 rounded border-slate-300" />
          <span>{field.name}</span>
        </label>
      );

    case REGISTRATION_FIELD_TYPE.SELECT: {
      const options = Array.isArray(field.options) ? field.options : [];
      return (
        <div className="space-y-1.5">
          <select disabled className={PREVIEW_INPUT_CLASS} defaultValue="">
            <option value="">Select an option...</option>
            {options.map((opt, idx) => (
              <option key={idx} value={String(opt)}>
                {String(opt)}
              </option>
            ))}
          </select>
          {options.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {options.map((opt, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200"
                >
                  {String(opt)}
                </span>
              ))}
            </div>
          )}
        </div>
      );
    }

    case REGISTRATION_FIELD_TYPE.MULTI_SELECT: {
      const options = Array.isArray(field.options) ? field.options : [];
      return (
        <div className="space-y-1.5 pt-0.5">
          {options.map((opt, idx) => (
            <label key={idx} className="flex items-center gap-2 text-xs text-slate-600 cursor-not-allowed">
              <input type="checkbox" disabled className="w-3.5 h-3.5 rounded border-slate-300" />
              <span>{String(opt)}</span>
            </label>
          ))}
        </div>
      );
    }

    case REGISTRATION_FIELD_TYPE.TEXT:
    default:
      return (
        <input
          type="text"
          disabled
          placeholder={`Enter ${String(field.name || 'value').toLowerCase()}`}
          className={PREVIEW_INPUT_CLASS}
        />
      );
  }
}

/**
 * Renders the participant-facing registration form preview with locked Name/Email and custom fields.
 */
export function RegistrationFormPreview({ registrationFields = [] }) {
  const customFields = [...(Array.isArray(registrationFields) ? registrationFields : [])].sort(
    (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  );
  const allFields = [...DEFAULT_PARTICIPANT_FIELDS, ...customFields];

  return (
    <div className="bg-slate-50/70 border border-[#E5EAF1] rounded-2xl p-4 sm:p-5 space-y-3.5">
      {allFields.map((field, index) => {
        const isDefault = Boolean(field.isDefault);
        const typeLabel = FIELD_TYPE_LABELS[field.type] || field.type;

        return (
          <div
            key={field.id || field.key || index}
            className={`rounded-xl border p-3.5 bg-white ${
              isDefault ? 'border-blue-100 bg-blue-50/20' : 'border-[#E5EAF1]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-400">#{index + 1}</span>
                <span className="text-xs font-bold text-[#111827]">
                  {field.name}
                  {field.isRequired && <span className="text-rose-500 ml-0.5">*</span>}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {isDefault && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#2563EB] border border-blue-100">
                    <Lock className="w-2.5 h-2.5" />
                    Default
                  </span>
                )}
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                  {typeLabel}
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-200">
                  {field.key}
                </span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                    field.isRequired
                      ? 'bg-rose-50 text-rose-700 border-rose-100'
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  {field.isRequired ? 'Required' : 'Optional'}
                </span>
              </div>
            </div>

            {field.type !== REGISTRATION_FIELD_TYPE.BOOLEAN ? (
              renderFieldPreviewControl(field)
            ) : (
              <div className="pt-0.5">{renderFieldPreviewControl(field)}</div>
            )}
          </div>
        );
      })}

      {customFields.length === 0 && (
        <div className="p-3 bg-white border border-dashed border-[#E5EAF1] rounded-xl text-xs text-[#64748B] text-center">
          No custom fields configured. Only participant Name and Email are collected for this event.
        </div>
      )}
    </div>
  );
}

/**
 * Read-only modal for inspecting an event's registration form structure.
 */
export default function RegistrationFormViewerModal({ isOpen, onClose, event }) {
  const customFields = Array.isArray(event?.registrationFields) ? event.registrationFields : [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Registration Form Structure"
      description={
        event
          ? `${event.name} • 2 default fields + ${customFields.length} custom ${customFields.length === 1 ? 'field' : 'fields'}`
          : undefined
      }
      maxWidth="max-w-2xl"
    >
      <div className="space-y-4 text-left">
        <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-xl flex items-start gap-2.5 text-xs text-blue-900">
          <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold">Form Structure Preview:</span> Full Name and Email Address are collected first by default. Custom form fields are locked once the event is created.
          </div>
        </div>

        <RegistrationFormPreview registrationFields={customFields} />

        <div className="pt-3 border-t border-[#E5EAF1] flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs text-[#64748B]">
            <ClipboardList className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Total fields: {2 + customFields.length}</span>
          </div>
          <Button type="button" variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
