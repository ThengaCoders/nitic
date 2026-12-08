import { EVENT_CATEGORY_OPTIONS, EVENT_STATUS } from '../../utils/constants';

const INPUT_CLASS =
  'w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5EAF1] rounded-xl focus:ring-2 focus:ring-[#2563EB] focus:outline-none';
const LABEL_CLASS = 'block text-xs font-semibold text-[#111827] mb-1';

/**
 * Shared event form fields used by both standalone event and fest event forms.
 */
export default function EventFormFields({ formData, onChange, isEdit = false }) {
  const updateField = (field, value) => {
    onChange({ ...formData, [field]: value });
  };

  return (
    <>
      <div>
        <label className={LABEL_CLASS}>Event Title *</label>
        <input
          type="text"
          required
          value={formData.name}
          onChange={(e) => updateField('name', e.target.value)}
          placeholder="e.g. National AI Bootcamp, 36hr Hackathon"
          className={INPUT_CLASS}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL_CLASS}>Category</label>
          <select
            value={formData.category}
            onChange={(e) => updateField('category', e.target.value)}
            className={INPUT_CLASS}
          >
            {EVENT_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL_CLASS}>Event Date</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => updateField('date', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL_CLASS}>Timing / Schedule</label>
          <input
            type="text"
            value={formData.time}
            onChange={(e) => updateField('time', e.target.value)}
            placeholder="e.g. 09:00 AM – 05:00 PM"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Venue / Location</label>
          <input
            type="text"
            value={formData.venue}
            onChange={(e) => updateField('venue', e.target.value)}
            placeholder="e.g. Aryabhatta Hall, NIT Calicut"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL_CLASS}>Ticket Price (₹)</label>
          <input
            type="number"
            min="0"
            value={formData.ticketPrice}
            onChange={(e) => updateField('ticketPrice', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Total Capacity</label>
          <input
            type="number"
            min="1"
            value={formData.capacity}
            onChange={(e) => updateField('capacity', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL_CLASS}>Registration Start</label>
          <input
            type="datetime-local"
            value={formData.registrationStartAt}
            onChange={(e) => updateField('registrationStartAt', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Registration End</label>
          <input
            type="datetime-local"
            value={formData.registrationEndAt}
            onChange={(e) => updateField('registrationEndAt', e.target.value)}
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div>
        <label className={LABEL_CLASS}>Event Status</label>
        <select
          value={formData.status}
          onChange={(e) => updateField('status', e.target.value)}
          className={INPUT_CLASS}
        >
          <option value={EVENT_STATUS.DRAFT}>Draft</option>
          <option value={EVENT_STATUS.OPEN}>{isEdit ? 'Open' : 'Publish'}</option>
          {isEdit && <option value={EVENT_STATUS.CLOSED}>Closed</option>}
          {isEdit && <option value={EVENT_STATUS.COMPLETED}>Completed</option>}
        </select>
      </div>

      <div>
        <label className={LABEL_CLASS}>Description</label>
        <textarea
          rows={2}
          value={formData.description}
          onChange={(e) => updateField('description', e.target.value)}
          placeholder="Short description of the event, eligibility, or rules..."
          className={`${INPUT_CLASS} resize-none`}
        />
      </div>
    </>
  );
}
