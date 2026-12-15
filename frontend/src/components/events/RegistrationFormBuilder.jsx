import { useState } from 'react';
import { Plus, Trash2, Lock, Eye, PencilRuler, X, AlertCircle } from 'lucide-react';
import {
  DEFAULT_PARTICIPANT_FIELDS,
  REGISTRATION_FIELD_TYPE,
  REGISTRATION_FIELD_TYPE_OPTIONS
} from '../../utils/constants';
import {
  CHOICE_FIELD_TYPES,
  generateFieldKey,
  normalizeRegistrationFields,
  validateCustomField
} from '../../utils/eventFormUtils';
import { RegistrationFormPreview } from './RegistrationFormViewerModal';

const INPUT_CLASS =
  'w-full px-3 py-2 text-xs bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none';
const LABEL_CLASS = 'block text-[11px] font-semibold text-[#111827] mb-1';

const FIELD_TYPE_LABELS = Object.fromEntries(
  REGISTRATION_FIELD_TYPE_OPTIONS.map((opt) => [opt.value, opt.label])
);

const INITIAL_DRAFT = {
  name: '',
  key: '',
  type: REGISTRATION_FIELD_TYPE.TEXT,
  isRequired: false,
  options: []
};

/**
 * Custom registration form builder rendered during event creation.
 * Enforces locked default Name & Email fields and backend RegistrationField rules.
 */
export default function RegistrationFormBuilder({ fields = [], onChange }) {
  const [draft, setDraft] = useState(INITIAL_DRAFT);
  const [keyManuallyEdited, setKeyManuallyEdited] = useState(false);
  const [optionInput, setOptionInput] = useState('');
  const [error, setError] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  const isChoiceType = CHOICE_FIELD_TYPES.has(draft.type);

  const handleLabelChange = (value) => {
    setError('');
    setDraft((prev) => ({
      ...prev,
      name: value,
      key: keyManuallyEdited ? prev.key : generateFieldKey(value)
    }));
  };

  const handleKeyChange = (value) => {
    setError('');
    setKeyManuallyEdited(true);
    setDraft((prev) => ({ ...prev, key: value }));
  };

  const handleTypeChange = (type) => {
    setError('');
    setDraft((prev) => ({
      ...prev,
      type,
      options: CHOICE_FIELD_TYPES.has(type) ? prev.options : []
    }));
    if (!CHOICE_FIELD_TYPES.has(type)) {
      setOptionInput('');
    }
  };

  const handleAddOption = () => {
    const trimmed = optionInput.trim();
    if (!trimmed) return;
    if (draft.options.some((opt) => opt.toLowerCase() === trimmed.toLowerCase())) {
      setError(`Option "${trimmed}" is already added.`);
      return;
    }
    setError('');
    setDraft((prev) => ({ ...prev, options: [...prev.options, trimmed] }));
    setOptionInput('');
  };

  const handleRemoveOption = (indexToRemove) => {
    setDraft((prev) => ({
      ...prev,
      options: prev.options.filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleAddField = () => {
    const validationError = validateCustomField(draft, fields);
    if (validationError) {
      setError(validationError);
      return;
    }

    const nextFields = normalizeRegistrationFields([
      ...fields,
      {
        id: `fld-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: draft.name.trim(),
        key: draft.key.trim(),
        type: draft.type,
        isRequired: Boolean(draft.isRequired),
        options: isChoiceType ? draft.options : null
      }
    ]);

    onChange(nextFields);
    setDraft(INITIAL_DRAFT);
    setKeyManuallyEdited(false);
    setOptionInput('');
    setError('');
  };

  const handleDeleteField = (fieldId) => {
    const remaining = fields.filter((f) => f.id !== fieldId);
    onChange(normalizeRegistrationFields(remaining));
  };

  return (
    <div className="pt-4 border-t border-[#E5EAF1] space-y-3">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#111827]">
              Registration Form Fields
            </h4>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-100">
              2 Default + {fields.length} Custom
            </span>
          </div>
          <p className="text-[11px] text-[#64748B] mt-0.5">
            Name and Email are collected first by default. Custom fields cannot be edited after event creation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPreviewMode((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-[#E5EAF1] bg-white hover:bg-slate-50 text-[#111827] transition-colors cursor-pointer"
        >
          {previewMode ? (
            <>
              <PencilRuler className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Configure Fields</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Preview Form</span>
            </>
          )}
        </button>
      </div>

      {previewMode ? (
        <RegistrationFormPreview registrationFields={fields} />
      ) : (
        <div className="space-y-3">
          {/* Locked Default Fields + Added Custom Fields */}
          <div className="space-y-2">
            {DEFAULT_PARTICIPANT_FIELDS.map((field, idx) => (
              <div
                key={field.id}
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-blue-50/40 border border-blue-100 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[10px] font-bold text-slate-400">#{idx + 1}</span>
                  <Lock className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span className="font-semibold text-[#111827] truncate">{field.name}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white text-slate-500 border border-blue-100">
                    {field.key}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white text-slate-600 border border-slate-200">
                    {FIELD_TYPE_LABELS[field.type]}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-100">
                    Required
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-100/70 text-[#2563EB]">
                    Default
                  </span>
                </div>
              </div>
            ))}

            {fields.map((field, idx) => (
              <div
                key={field.id}
                className="flex items-start justify-between gap-2 px-3 py-2.5 rounded-xl bg-white border border-[#E5EAF1] text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400">#{idx + 3}</span>
                    <span className="font-semibold text-[#111827]">{field.name}</span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-200">
                      {field.key}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {FIELD_TYPE_LABELS[field.type] || field.type}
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

                  {Array.isArray(field.options) && field.options.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1 pl-5">
                      <span className="text-[10px] text-slate-400 font-medium">Options:</span>
                      {field.options.map((opt, optIdx) => (
                        <span
                          key={optIdx}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200"
                        >
                          {opt}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteField(field.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                  aria-label={`Delete ${field.name} field`}
                  title="Remove custom field"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Custom Field Sub-form */}
          <div className="p-3.5 rounded-xl bg-slate-50/80 border border-dashed border-slate-300 space-y-3">
            <div className="text-[11px] font-bold text-[#111827]">Add Custom Field</div>

            {error && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-[11px] flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className={LABEL_CLASS}>Field Label *</label>
                <input
                  type="text"
                  value={draft.name}
                  onChange={(e) => handleLabelChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddField();
                    }
                  }}
                  placeholder="e.g. College / Organization"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Field Type *</label>
                <select
                  value={draft.type}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className={INPUT_CLASS}
                >
                  {REGISTRATION_FIELD_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Field Key *</label>
                <input
                  type="text"
                  value={draft.key}
                  onChange={(e) => handleKeyChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddField();
                    }
                  }}
                  placeholder="e.g. organization"
                  className={`${INPUT_CLASS} font-mono`}
                />
              </div>
            </div>

            {isChoiceType && (
              <div className="space-y-2 p-2.5 bg-white rounded-xl border border-[#E5EAF1]">
                <label className={LABEL_CLASS}>
                  Selectable Options * ({draft.options.length} added)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={optionInput}
                    onChange={(e) => setOptionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddOption();
                      }
                    }}
                    placeholder="Type an option and press Add (e.g. S, M, L)"
                    className={INPUT_CLASS}
                  />
                  <button
                    type="button"
                    onClick={handleAddOption}
                    className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 hover:bg-slate-200 text-[#111827] transition-colors cursor-pointer shrink-0"
                  >
                    Add
                  </button>
                </div>

                {draft.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {draft.options.map((opt, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-lg bg-blue-50 text-[#163B78] border border-blue-100"
                      >
                        <span>{opt}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(idx)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label={`Remove option ${opt}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[#111827] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={draft.isRequired}
                  onChange={(e) => setDraft((prev) => ({ ...prev, isRequired: e.target.checked }))}
                  className="w-3.5 h-3.5 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                <span>Required field</span>
              </label>

              <button
                type="button"
                onClick={handleAddField}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#163B78] hover:bg-[#102c5c] text-white transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Custom Field</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
