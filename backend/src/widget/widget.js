/**
 * Embeddable Event Registration Widget
 *
 * Reusable, self-contained, and CSS-isolated registration widget.
 * Uses Shadow DOM for complete styling isolation from the host website.
 *
 * Default (Popup) Usage:
 * <div id="event-registration-EVENT_ID"></div>
 * <script
 *   src="https://yourplatform.com/widget/widget.js"
 *   data-event-id="EVENT_ID"
 *   data-target="event-registration-EVENT_ID"
 *   data-api-base="https://yourplatform.com/api/public"
 *   data-button-text="Register Now"
 *   data-button-color="#2563eb"
 *   data-button-size="md">
 * </script>
 *
 * Inline Usage:
 * Add data-mode="inline" to render the form directly inside data-target.
 */

(function () {
  'use strict';

  function sanitizeColor(color) {
    if (typeof color !== 'string') return '#2563eb';
    const trimmed = color.trim();
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
      return trimmed;
    }
    if (/^(rgb|rgba|hsl|hsla)\([0-9.,%\s]+\)$/.test(trimmed)) {
      return trimmed;
    }
    if (/^[a-zA-Z]{3,24}$/.test(trimmed)) {
      return trimmed;
    }
    return '#2563eb';
  }

  function getContrastTextColor(color) {
    const hexMatch = typeof color === 'string' && color.trim().match(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
    if (!hexMatch) return '#ffffff';

    let hex = hexMatch[1];
    if (hex.length === 3) {
      hex = hex.split('').map(c => c + c).join('');
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.65 ? '#111827' : '#ffffff';
  }

  function sanitizeSize(size) {
    const normalized = String(size || 'md').trim().toLowerCase();
    if (normalized === 'sm' || normalized === 'md' || normalized === 'lg') {
      return normalized;
    }
    return 'md';
  }

  if (!window.EventRegistrationWidget) {
    class EventRegistrationWidget {
      constructor(config = {}) {
        this.eventId = config.eventId;
        this.targetId = config.target;
        this.mountElement = config.mountElement || null;
        this.apiBase = (config.apiBase || '').replace(/\/$/, '') || '/api/public';
        this.mode = String(config.mode || 'popup').toLowerCase() === 'inline' ? 'inline' : 'popup';
        this.buttonText = (config.buttonText || 'Register Now').trim() || 'Register Now';
        this.buttonColor = sanitizeColor(config.buttonColor || '#2563eb');
        this.buttonTextColor = getContrastTextColor(this.buttonColor);
        this.buttonSize = sanitizeSize(config.buttonSize || 'md');

        this.container = null;
        this.buttonShadow = null;
        this.modalHost = null;
        this.shadow = null;
        this.fields = [];
        this.fieldsLoaded = false;
        this.formValues = { name: '', email: '', fields: {} };
        this.state = {
          isOpen: false,
          loading: false,
          submitting: false,
          error: null,
          validationErrors: {},
          successData: null,
          paymentReceived: false   // <- new
        };

        this._boundKeyDown = this.handleKeyDown.bind(this);
        this.init();
        this.paymentInProgress = false;
      }

      async init() {
        this.container = this.mountElement || (this.targetId ? document.getElementById(this.targetId) : null);
        if (!this.container) {
          console.error(`[EventRegistrationWidget] Target container #${this.targetId} not found.`);
          return;
        }

        // Clean up any prior widget instance mounted on this container
        if (typeof this.container.__niticDestroy === 'function') {
          this.container.__niticDestroy();
        }
        this.container.__niticDestroy = () => this.destroy();

        if (this.mode === 'inline') {
          this.shadow = this.getOrAttachShadow(this.container);
          this.state.loading = true;
          this.render();

          if (!this.eventId) {
            this.setError('Missing data-event-id configuration attribute.');
            return;
          }

          await this.loadRegistrationFields();
          return;
        }

        // Popup mode: render customizable trigger button in mount container
        this.buttonShadow = this.getOrAttachShadow(this.container);
        this.renderTriggerButton();
      }

      getOrAttachShadow(element) {
        if (element.shadowRoot) {
          return element.shadowRoot;
        }
        try {
          return element.attachShadow({ mode: 'open' });
        } catch {
          return element;
        }
      }

      destroy() {
        this.closeModal();
      }

      renderTriggerButton() {
        if (!this.buttonShadow) return;

        const sizeStyles = {
          sm: 'padding: 8px 14px; font-size: 0.85rem; border-radius: 6px;',
          md: 'padding: 11px 20px; font-size: 0.95rem; border-radius: 8px;',
          lg: 'padding: 14px 28px; font-size: 1.05rem; border-radius: 10px;'
        };

        const btnCss = `
          :host {
            display: inline-block;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          }
          .nitic-trigger-btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            background-color: ${this.buttonColor};
            color: ${this.buttonTextColor};
            border: none;
            font-family: inherit;
            font-weight: 600;
            line-height: 1.25;
            cursor: pointer;
            box-shadow: 0 2px 6px rgba(15, 23, 42, 0.14);
            transition: filter 0.15s ease, transform 0.08s ease, box-shadow 0.15s ease;
            ${sizeStyles[this.buttonSize] || sizeStyles.md}
          }
          .nitic-trigger-btn:hover {
            filter: brightness(0.92);
            box-shadow: 0 4px 10px rgba(15, 23, 42, 0.18);
          }
          .nitic-trigger-btn:active {
            transform: translateY(1px);
          }
          .nitic-trigger-btn:focus-visible {
            outline: 2px solid ${this.buttonColor};
            outline-offset: 2px;
          }
        `;

        this.buttonShadow.innerHTML = `
          <style>${btnCss}</style>
          <button type="button" class="nitic-trigger-btn">${this.escapeHtml(this.buttonText)}</button>
        `;

        const btn = this.buttonShadow.querySelector('.nitic-trigger-btn');
        if (btn) {
          btn.addEventListener('click', () => this.openModal());
        }
      }

      async openModal() {
        if (this.state.isOpen) return;

        this.modalHost = document.createElement('div');
        this.modalHost.setAttribute('data-nitic-modal', this.eventId || 'widget');
        document.body.appendChild(this.modalHost);

        this.shadow = this.getOrAttachShadow(this.modalHost);
        this.previousBodyOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', this._boundKeyDown);

        this.state.isOpen = true;

        if (!this.eventId) {
          this.setError('Missing data-event-id configuration attribute.');
          return;
        }

        if (!this.fieldsLoaded) {
          await this.loadRegistrationFields();
        } else {
          this.render();
        }
      }

      closeModal() {
        if (!this.state.isOpen && !this.modalHost) return;

        this.state.isOpen = false;
        document.removeEventListener('keydown', this._boundKeyDown);

        if (this.modalHost && this.modalHost.parentNode) {
          this.modalHost.parentNode.removeChild(this.modalHost);
        }
        this.modalHost = null;
        this.shadow = null;

        if (this.previousBodyOverflow !== undefined) {
          document.body.style.overflow = this.previousBodyOverflow;
          this.previousBodyOverflow = undefined;
        } else {
          document.body.style.overflow = '';
        }

        if (this.state.successData) {
          this.state.successData = null;
          this.state.paymentReceived = false;
          this.state.error = null;
          this.state.validationErrors = {};
        }
      }

      handleKeyDown(e) {
        if (e.key === 'Escape' && this.state.isOpen) {
          this.closeModal();
        }
      }

      async loadRegistrationFields() {
        this.setState({ loading: true, error: null });
        try {
          const response = await fetch(`${this.apiBase}/events/${encodeURIComponent(this.eventId)}/fields`);
          const json = await response.json();

          if (!response.ok || !json.success) {
            throw new Error(json.message || `Failed to load fields (HTTP ${response.status})`);
          }

          this.fields = Array.isArray(json.data) ? json.data : [];
          this.fieldsLoaded = true;
          this.setState({ loading: false });
        } catch (err) {
          this.setError(err.message || 'Unable to connect to registration server. Please try again later.');
        }
      }

      setState(newState) {
        this.state = { ...this.state, ...newState };
        this.render();
      }

      setError(message) {
        this.setState({ loading: false, submitting: false, error: message });
      }

      saveFormValues(formData) {
        const nextValues = {
          name: formData.get('name') || '',
          email: formData.get('email') || '',
          fields: {}
        };

        this.fields.forEach(field => {
          const key = field.key;
          if (field.type === 'MULTI_SELECT') {
            nextValues.fields[key] = formData.getAll(`fields[${key}][]`);
          } else if (field.type === 'BOOLEAN') {
            nextValues.fields[key] = formData.get(`fields[${key}]`) === 'on';
          } else {
            nextValues.fields[key] = formData.get(`fields[${key}]`) || '';
          }
        });

        this.formValues = nextValues;
      }

      /**
       * Client-side validation before submission
       */
      validateForm(formData) {
        const errors = {};
        const name = (formData.get('name') || '').trim();
        const email = (formData.get('email') || '').trim();

        if (!name) {
          errors.name = 'Full name is required.';
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
          errors.email = 'Email address is required.';
        } else if (!emailRegex.test(email)) {
          errors.email = 'Please enter a valid email address.';
        }

        // Validate dynamic fields
        this.fields.forEach(field => {
          const key = field.key;

          if (field.type === 'MULTI_SELECT') {
            const selected = formData.getAll(`fields[${key}][]`);
            if (field.isRequired && (!selected || selected.length === 0)) {
              errors[key] = `${field.name} is required. Select at least one.`;
            }
          } else if (field.type === 'BOOLEAN') {
            const isChecked = formData.get(`fields[${key}]`) === 'on';
            if (field.isRequired && !isChecked) {
              errors[key] = `You must agree to ${field.name}.`;
            }
          } else {
            const val = (formData.get(`fields[${key}]`) || '').trim();
            if (field.isRequired && !val) {
              errors[key] = `${field.name} is required.`;
              return;
            }

            if (val) {
              if (field.type === 'NUMBER' && isNaN(Number(val))) {
                errors[key] = `${field.name} must be a valid number.`;
              } else if (field.type === 'EMAIL' && !emailRegex.test(val)) {
                errors[key] = 'Please enter a valid email address.';
              } else if (field.type === 'PHONE' && !/^\+?[0-9\s\-()]{7,25}$/.test(val)) {
                errors[key] = 'Please enter a valid phone number.';
              } else if (field.type === 'URL') {
                try {
                  const u = new URL(val);
                  if (!['http:', 'https:'].includes(u.protocol)) {
                    errors[key] = 'URL must begin with http:// or https://';
                  }
                } catch {
                  errors[key] = 'Please enter a valid URL.';
                }
              }
            }
          }
        });

        return errors;
      }

      async handleSubmit(e) {
        e.preventDefault();

        const form = this.shadow && this.shadow.querySelector('form');
        if (!form) return;

        // Read and persist entered values BEFORE any setState/render call
        const formData = new FormData(form);
        this.saveFormValues(formData);

        const errors = this.validateForm(formData);

        if (Object.keys(errors).length > 0) {
          this.setState({ error: null, validationErrors: errors });
          const firstErrorKey = Object.keys(errors)[0];
          const errorEl = this.shadow && this.shadow.querySelector(`[data-field-key="${firstErrorKey}"]`);
          if (errorEl) errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }

        // Construct JSON payload
        const payload = {
          name: (formData.get('name') || '').trim(),
          email: (formData.get('email') || '').trim().toLowerCase(),
          fields: {}
        };

        this.fields.forEach(field => {
          const key = field.key;
          if (field.type === 'MULTI_SELECT') {
            payload.fields[key] = formData.getAll(`fields[${key}][]`);
          } else if (field.type === 'BOOLEAN') {
            payload.fields[key] = formData.get(`fields[${key}]`) === 'on';
          } else if (field.type === 'NUMBER') {
            const raw = formData.get(`fields[${key}]`);
            payload.fields[key] = raw ? Number(raw) : null;
          } else {
            payload.fields[key] = formData.get(`fields[${key}]`);
          }
        });

        this.setState({ submitting: true, error: null, validationErrors: {} });

        try {
          const response = await fetch(`${this.apiBase}/events/${encodeURIComponent(this.eventId)}/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
          });

          const result = await response.json();

          if (!response.ok) {
            if (result.errors && Array.isArray(result.errors)) {
              const serverErrors = {};
              result.errors.forEach(err => {
                if (err.field) serverErrors[err.field] = err.message;
              });
              this.setState({
                submitting: false,
                validationErrors: serverErrors,
                error: result.message || 'Validation failed. Please correct highlighted fields.'
              });
              return;
            }
            throw new Error(result.message || `Registration failed (HTTP ${response.status})`);
          }

          // Registration successful — clear stored values for next registration
          this.formValues = { name: '', email: '', fields: {} };
          this.setState({
            submitting: false,
            successData: result
          });
          this.emitRegistered(result);
        } catch (err) {
          this.setError(err.message || 'Network error occurred during registration. Please try again.');
        }
      }

      /**
       * Render Methods
       */
      render() {
        if (!this.shadow) return;
        if (this.mode === 'popup' && !this.state.isOpen) return;

        const isPopup = this.mode === 'popup';

        const styles = `
          :host {
            display: block;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            color: #1f2937;
            box-sizing: border-box;
            line-height: 1.5;
          }
          *, *::before, *::after {
            box-sizing: inherit;
          }
          .modal-backdrop {
            position: fixed;
            inset: 0;
            z-index: 2147483000;
            background: rgba(15, 23, 42, 0.62);
            backdrop-filter: blur(2px);
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 16px;
            overflow-y: auto;
          }
          .widget-wrapper {
            position: relative;
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 12px;
            padding: 24px;
            box-shadow: ${isPopup ? '0 24px 48px -12px rgba(15, 23, 42, 0.28)' : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)'};
            width: 100%;
            max-width: 560px;
            margin: ${isPopup ? 'auto' : '0 auto'};
            ${isPopup ? 'max-height: 90vh; overflow-y: auto;' : ''}
          }
          .modal-close-btn {
            position: absolute;
            top: 14px;
            right: 14px;
            width: 32px;
            height: 32px;
            border-radius: 8px;
            border: 1px solid #e5e7eb;
            background: #f9fafb;
            color: #4b5563;
            font-size: 20px;
            line-height: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: background-color 0.15s ease, color 0.15s ease;
          }
          .modal-close-btn:hover {
            background: #f3f4f6;
            color: #111827;
          }
          .widget-header {
            margin-bottom: 20px;
            border-bottom: 1px solid #f3f4f6;
            padding-bottom: 12px;
            ${isPopup ? 'padding-right: 36px;' : ''}
          }
          .widget-title {
            font-size: 1.35rem;
            font-weight: 700;
            color: #111827;
            margin: 0 0 4px 0;
          }
          .widget-subtitle {
            font-size: 0.875rem;
            color: #6b7280;
            margin: 0;
          }
          .form-group {
            margin-bottom: 18px;
          }
          .form-label {
            display: block;
            font-size: 0.875rem;
            font-weight: 600;
            color: #374151;
            margin-bottom: 6px;
          }
          .required-star {
            color: #ef4444;
            margin-left: 2px;
          }
          .form-control {
            width: 100%;
            padding: 10px 12px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 0.95rem;
            color: #1f2937;
            background-color: #fff;
            transition: border-color 0.15s ease, box-shadow 0.15s ease;
            outline: none;
          }
          .form-control:focus {
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
          }
          .form-control.has-error {
            border-color: #ef4444;
            background-color: #fef2f2;
          }
          .form-control.has-error:focus {
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.15);
          }
          .field-error {
            color: #dc2626;
            font-size: 0.8rem;
            margin-top: 4px;
          }
          .checkbox-group, .radio-group {
            display: flex;
            flex-direction: column;
            gap: 8px;
            margin-top: 4px;
          }
          .option-label {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            font-size: 0.9rem;
            color: #4b5563;
            cursor: pointer;
          }
          .option-label input[type="checkbox"],
          .option-label input[type="radio"] {
            width: 16px;
            height: 16px;
            accent-color: #2563eb;
            cursor: pointer;
          }
          .alert {
            padding: 12px 16px;
            border-radius: 6px;
            margin-bottom: 18px;
            font-size: 0.875rem;
          }
          .alert-error {
            background-color: #fee2e2;
            color: #991b1b;
            border: 1px solid #fecaca;
          }
          .btn-submit {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            padding: 12px 18px;
            background-color: #2563eb;
            color: #ffffff;
            font-size: 1rem;
            font-weight: 600;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            transition: background-color 0.15s ease, transform 0.05s ease;
          }
          .btn-submit:hover:not(:disabled) {
            background-color: #1d4ed8;
          }
          .btn-submit:active:not(:disabled) {
            transform: translateY(1px);
          }
          .btn-submit:disabled {
            opacity: 0.65;
            cursor: not-allowed;
          }
          .btn-primary {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            padding: 12px 18px;
            background-color: #2563eb;
            color: white;
            font-size: 1rem;
            font-weight: 600;
            border: none;
            border-radius: 6px;
            cursor: pointer;
          }

          .btn-primary:hover {
            background-color: #1d4ed8;
          }
          .spinner {
            width: 20px;
            height: 20px;
            border: 2px solid rgba(255,255,255,0.3);
            border-top-color: #ffffff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
            margin-right: 8px;
          }
          .loading-skeleton {
            display: flex;
            flex-direction: column;
            gap: 12px;
            padding: 20px 0;
          }
          .skeleton-bar {
            height: 38px;
            background: linear-gradient(90deg, #f3f4f6 25%, #e5e7eb 50%, #f3f4f6 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
            border-radius: 6px;
          }
          .skeleton-title {
            width: 50%;
            height: 24px;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }

          /* Success Card Styles */
          .success-card {
            text-align: center;
            padding: 24px 12px;
          }
          .success-icon-badge {
            width: 56px;
            height: 56px;
            background-color: #d1fae5;
            color: #059669;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            margin-bottom: 16px;
          }
          .payment-icon-badge {
            width: 56px;
            height: 56px;
            background-color: #fef3c7;
            color: #d97706;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 28px;
            margin-bottom: 16px;
          }
          .success-title {
            font-size: 1.4rem;
            font-weight: 700;
            color: #111827;
            margin: 0 0 8px 0;
          }
          .success-description {
            font-size: 0.95rem;
            color: #4b5563;
            margin: 0 0 20px 0;
          }
          .ticket-box {
            background: #f9fafb;
            border: 2px dashed #d1d5db;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
            text-align: left;
          }
          .ticket-row {
            display: flex;
            justify-content: space-between;
            padding: 6px 0;
            font-size: 0.9rem;
            border-bottom: 1px solid #f3f4f6;
          }
          .ticket-row:last-child {
            border-bottom: none;
          }
          .ticket-label {
            color: #6b7280;
            font-weight: 500;
          }
          .ticket-value {
            color: #111827;
            font-weight: 600;
            word-break: break-all;
          }
          .qr-mock-box {
            margin-top: 16px;
            padding: 16px;
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            text-align: center;
          }
          .qr-image {
            display: block;
            width: 220px;
            height: 220px;
            max-width: 100%;
            margin: 0 auto 10px;
            image-rendering: pixelated;
          }
          .btn-download {
            display: inline-block;
            font-size: 0.85rem;
            font-weight: 600;
            color: #2563eb;
            text-decoration: none;
            padding: 6px 12px;
            border: 1px solid #bfdbfe;
            border-radius: 6px;
            background: #eff6ff;
          }
          .email-note {
            font-size: 0.85rem;
            color: #4b5563;
            margin: 12px 0;
            line-height: 1.4;
          }
          .email-note-warn {
            color: #92400e;
            background: #fffbeb;
            border: 1px solid #fde68a;
            border-radius: 6px;
            padding: 8px 10px;
          }
          .qr-placeholder-symbol {
            font-size: 42px;
            line-height: 1;
            margin-bottom: 8px;
          }
          .qr-token-label {
            font-family: monospace;
            font-size: 0.85rem;
            color: #374151;
            background: #f3f4f6;
            padding: 4px 8px;
            border-radius: 4px;
            display: inline-block;
            max-width: 100%;
            overflow-wrap: break-word;
          }
          .btn-secondary {
            background: #f3f4f6;
            color: #374151;
            border: 1px solid #d1d5db;
            padding: 8px 16px;
            border-radius: 6px;
            font-weight: 500;
            cursor: pointer;
            margin-top: 14px;
          }
          .btn-secondary:hover {
            background: #e5e7eb;
          }
        `;

        let contentHtml;

        if (this.state.loading) {
          contentHtml = `
            <div class="loading-skeleton">
              <div class="skeleton-bar skeleton-title"></div>
              <div class="skeleton-bar"></div>
              <div class="skeleton-bar"></div>
              <div class="skeleton-bar"></div>
            </div>
          `;
        } else if (this.state.successData) {
          contentHtml = this.renderSuccessView();
        } else {
          contentHtml = this.renderFormView();
        }

        const closeBtnHtml = isPopup
          ? '<button type="button" class="modal-close-btn" aria-label="Close registration">&times;</button>'
          : '';

        const wrapperHtml = `
          <div class="widget-wrapper">
            ${closeBtnHtml}
            ${contentHtml}
          </div>
        `;

        this.shadow.innerHTML = isPopup
          ? `<style>${styles}</style><div class="modal-backdrop">${wrapperHtml}</div>`
          : `<style>${styles}</style>${wrapperHtml}`;

        if (isPopup) {
          const backdrop = this.shadow.querySelector('.modal-backdrop');
          const closeBtn = this.shadow.querySelector('.modal-close-btn');
          if (backdrop) {
            backdrop.addEventListener('click', (e) => {
              if (e.target === backdrop) this.closeModal();
            });
          }
          if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeModal());
          }
        }

        // Attach form listeners
        if (!this.state.loading && !this.state.successData) {
          const form = this.shadow.querySelector('form');
          if (form) {
            form.addEventListener('submit', this.handleSubmit.bind(this));
            const syncValues = () => this.saveFormValues(new FormData(form));
            form.addEventListener('input', syncValues);
            form.addEventListener('change', syncValues);
          }
        } else if (this.state.successData) {
          const resetBtn = this.shadow.querySelector('#btn-register-another');
          if (resetBtn) {
            resetBtn.addEventListener('click', () => {
              this.formValues = { name: '', email: '', fields: {} };
              this.setState({ successData: null, paymentReceived: false, error: null, validationErrors: {} });
            });
          }

          const payBtn = this.shadow.querySelector('#btn-proceed-payment');

          if (payBtn) {
            payBtn.addEventListener('click', () => {
              this.startPayment();
            });
          }
        }

      }

      renderFormView() {
        const errorBanner = this.state.error
          ? `<div class="alert alert-error">${this.escapeHtml(this.state.error)}</div>`
          : '';

        const dynamicFieldsHtml = this.fields.map(field => this.renderFieldInput(field)).join('');

        return `
          <div class="widget-header">
            <h2 class="widget-title">Event Registration</h2>
            <p class="widget-subtitle">Please fill out the information below to secure your spot.</p>
          </div>

          ${errorBanner}

          <form novalidate>
            <!-- Participant Name -->
            <div class="form-group" data-field-key="name">
              <label class="form-label">
                Full Name <span class="required-star">*</span>
              </label>
              <input
                type="text"
                name="name"
                value="${this.escapeHtml(this.formValues.name || '')}"
                class="form-control ${this.state.validationErrors.name ? 'has-error' : ''}"
                placeholder="e.g. Jane Doe"
                required
              />
              ${this.renderFieldError('name')}
            </div>

            <!-- Participant Email -->
            <div class="form-group" data-field-key="email">
              <label class="form-label">
                Email Address <span class="required-star">*</span>
              </label>
              <input
                type="email"
                name="email"
                value="${this.escapeHtml(this.formValues.email || '')}"
                class="form-control ${this.state.validationErrors.email ? 'has-error' : ''}"
                placeholder="e.g. jane@example.com"
                required
              />
              ${this.renderFieldError('email')}
            </div>

            <!-- Dynamic Registration Fields -->
            ${dynamicFieldsHtml}

            <!-- Submit Button -->
            <button type="submit" class="btn-submit" ${this.state.submitting ? 'disabled' : ''}>
              ${this.state.submitting ? '<div class="spinner"></div> Registering...' : 'Complete Registration'}
            </button>
          </form>
        `;
      }

      renderFieldInput(field) {
        const key = field.key;
        const hasError = Boolean(this.state.validationErrors[key]);
        const requiredStar = field.isRequired ? '<span class="required-star">*</span>' : '';
        const savedVal = this.formValues.fields[key];

        let inputMarkup;

        switch (field.type) {
          case 'NUMBER':
            inputMarkup = `
              <input
                type="number"
                name="fields[${this.escapeHtml(key)}]"
                value="${this.escapeHtml(savedVal ?? '')}"
                class="form-control ${hasError ? 'has-error' : ''}"
                placeholder="Enter number"
                ${field.isRequired ? 'required' : ''}
              />`;
            break;

          case 'EMAIL':
            inputMarkup = `
              <input
                type="email"
                name="fields[${this.escapeHtml(key)}]"
                value="${this.escapeHtml(savedVal ?? '')}"
                class="form-control ${hasError ? 'has-error' : ''}"
                placeholder="name@example.com"
                ${field.isRequired ? 'required' : ''}
              />`;
            break;

          case 'PHONE':
            inputMarkup = `
              <input
                type="tel"
                name="fields[${this.escapeHtml(key)}]"
                value="${this.escapeHtml(savedVal ?? '')}"
                class="form-control ${hasError ? 'has-error' : ''}"
                placeholder="+1234567890"
                ${field.isRequired ? 'required' : ''}
              />`;
            break;

          case 'URL':
            inputMarkup = `
              <input
                type="url"
                name="fields[${this.escapeHtml(key)}]"
                value="${this.escapeHtml(savedVal ?? '')}"
                class="form-control ${hasError ? 'has-error' : ''}"
                placeholder="https://example.com"
                ${field.isRequired ? 'required' : ''}
              />`;
            break;

          case 'DATE':
            inputMarkup = `
              <input
                type="date"
                name="fields[${this.escapeHtml(key)}]"
                value="${this.escapeHtml(savedVal ?? '')}"
                class="form-control ${hasError ? 'has-error' : ''}"
                ${field.isRequired ? 'required' : ''}
              />`;
            break;

          case 'BOOLEAN':
            return `
              <div class="form-group" data-field-key="${this.escapeHtml(key)}">
                <label class="option-label">
                  <input
                    type="checkbox"
                    name="fields[${this.escapeHtml(key)}]"
                    ${savedVal ? 'checked' : ''}
                    ${field.isRequired ? 'required' : ''}
                  />
                  <span>${this.escapeHtml(field.name)} ${requiredStar}</span>
                </label>
                ${this.renderFieldError(key)}
              </div>
            `;

          case 'SELECT': {
            const options = Array.isArray(field.options) ? field.options : [];
            const optionsHtml = options.map(opt => {
              const val = typeof opt === 'object' && opt !== null ? opt.value : opt;
              const label = typeof opt === 'object' && opt !== null ? opt.label : opt;
              const isSelected = String(savedVal ?? '') === String(val);
              return `<option value="${this.escapeHtml(String(val))}" ${isSelected ? 'selected' : ''}>${this.escapeHtml(String(label))}</option>`;
            }).join('');

            inputMarkup = `
              <select
                name="fields[${this.escapeHtml(key)}]"
                class="form-control ${hasError ? 'has-error' : ''}"
                ${field.isRequired ? 'required' : ''}
              >
                <option value="">Select an option...</option>
                ${optionsHtml}
              </select>
            `;
            break;
          }

          case 'MULTI_SELECT': {
            const options = Array.isArray(field.options) ? field.options : [];
            const selectedSet = new Set(Array.isArray(savedVal) ? savedVal.map(String) : []);
            const checkboxesHtml = options.map(opt => {
              const val = typeof opt === 'object' && opt !== null ? opt.value : opt;
              const label = typeof opt === 'object' && opt !== null ? opt.label : opt;
              const isChecked = selectedSet.has(String(val));
              return `
                <label class="option-label">
                  <input
                    type="checkbox"
                    name="fields[${this.escapeHtml(key)}][]"
                    value="${this.escapeHtml(String(val))}"
                    ${isChecked ? 'checked' : ''}
                  />
                  <span>${this.escapeHtml(String(label))}</span>
                </label>
              `;
            }).join('');

            return `
              <div class="form-group" data-field-key="${this.escapeHtml(key)}">
                <label class="form-label">
                  ${this.escapeHtml(field.name)} ${requiredStar}
                </label>
                <div class="checkbox-group">
                  ${checkboxesHtml}
                </div>
                ${this.renderFieldError(key)}
              </div>
            `;
          }

          case 'TEXT':
          default:
            inputMarkup = `
              <input
                type="text"
                name="fields[${this.escapeHtml(key)}]"
                value="${this.escapeHtml(savedVal ?? '')}"
                class="form-control ${hasError ? 'has-error' : ''}"
                placeholder="Enter ${this.escapeHtml(field.name.toLowerCase())}"
                ${field.isRequired ? 'required' : ''}
              />`;
            break;
        }

        return `
          <div class="form-group" data-field-key="${this.escapeHtml(key)}">
            <label class="form-label">
              ${this.escapeHtml(field.name)} ${requiredStar}
            </label>
            ${inputMarkup}
            ${this.renderFieldError(key)}
          </div>
        `;
      }

      renderFieldError(key) {
        if (!this.state.validationErrors[key]) return '';
        return `<div class="field-error">${this.escapeHtml(this.state.validationErrors[key])}</div>`;
      }

      loadRazorpayScript() {
        return new Promise((resolve, reject) => {
          if (window.Razorpay) {
            resolve(true);
            return;
          }

          const script = document.createElement('script');

          script.src = 'https://checkout.razorpay.com/v1/checkout.js';

          script.onload = () => resolve(true);

          script.onerror = () => {
            reject(new Error('Unable to load Razorpay Checkout.'));
          };

          document.body.appendChild(script);
        });
      }

      async startPayment() {
        if (this.paymentInProgress) return;
        this.paymentInProgress = true;
        try {
          const data = this.state.successData?.data || {};
          const order = data.order || {};
          const registrationId = data.registrationId;

          // Make sure we have the existing order
          if (!order.orderId || !order.keyId || !registrationId) {
            throw new Error('Payment details are missing. Please contact the organisers.');
          }

          await this.loadRazorpayScript();

          const options = {
            key: order.keyId,
            amount: order.amount,
            currency: order.currency || 'INR',
            name: 'NITIC',
            description: 'Event registration',
            order_id: order.orderId,

            prefill: {
              name: order.participant?.name || '',
              email: order.participant?.email || ''
            },

            handler: async (response) => {
              await this.verifyPayment(response, registrationId);
            },

            modal: {
              ondismiss: () => {
                this.paymentInProgress = false;
              }
            }
          };

          const razorpay = new window.Razorpay(options);

          razorpay.on('payment.failed', (response) => {
            this.paymentInProgress = false;
            this.setError(
              response.error?.description || 'Payment failed. Please try again.'
            );
          });

          razorpay.open();

        } catch (error) {
          this.paymentInProgress = false;
          this.setError(error.message || 'Unable to start payment.');
        }
      }

      async verifyPayment(paymentResponse, registrationId) {
        // Handler fired = the user has paid. Hide the Pay button immediately.
        this.setState({ paymentReceived: true, error: null });

        try {
          const paymentApiBase = this.apiBase.replace(/\/api\/public\/?$/, '/api/payments');

          const response = await fetch(`${paymentApiBase}/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              registrationId,
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature
            })
          });

          const result = await response.json();

          if (response.ok && result.success && result.data.status === 'CONFIRMED') {
            this.paymentInProgress = false;
            this.setState({
              paymentReceived: false,
              error: null,
              successData: { success: true, paymentRequired: false, data: result.data }
            });
            return;
          }
        } catch (_) {
          // fall through: payment is done, only the confirmation call failed
        }

        // Verify failed or is still pending: stay on the "payment received" card
        this.paymentInProgress = false;
      }
      
      renderSuccessView() {
        const data = this.state.successData.data || {};
        const isPaymentRequired = Boolean(this.state.successData.paymentRequired);

        if (isPaymentRequired && this.state.paymentReceived) {
        return `
          <div class="success-card">
            <div class="payment-icon-badge">&#9203;</div>
            <h3 class="success-title">Payment received</h3>
            <p class="success-description">
              We're confirming your registration. Your ticket will be emailed to you shortly.
              Please don't pay again.
            </p>
          </div>
        `;
      }
                
        if (isPaymentRequired) {
          const order = data.order || {};
          const errorBanner = this.state.error
            ? `<div class="alert alert-error">${this.escapeHtml(this.state.error)}</div>`
            : '';

          return `
            <div class="success-card">
              <div class="payment-icon-badge">&#128179;</div>

              <h3 class="success-title">Registration Reserved!</h3>

              <p class="success-description">
                Your seat is reserved. Complete payment to confirm your registration.
              </p>

              <div class="ticket-box">
                <div class="ticket-row">
                  <span class="ticket-label">Registration ID</span>
                  <span class="ticket-value">
                    ${this.escapeHtml(data.registrationId || 'N/A')}
                  </span>
                </div>

                <div class="ticket-row">
                  <span class="ticket-label">Participant</span>
                  <span class="ticket-value">
                    ${this.escapeHtml(order.participant?.name || 'N/A')}
                  </span>
                </div>

                <div class="ticket-row">
                  <span class="ticket-label">Status</span>
                  <span class="ticket-value" style="color: #d97706;">
                    PENDING
                  </span>
                </div>

                <div class="ticket-row">
                  <span class="ticket-label">Registration Fee</span>
                  <span class="ticket-value" style="color: #111827; font-size: 1.1rem;">
                    ₹${Number(data.fee || 0).toFixed(2)}
                  </span>
                </div>
              </div>

              ${errorBanner}

              <button id="btn-proceed-payment" class="btn-primary">
                Proceed to Pay ₹${Number(data.fee || 0).toFixed(2)}
              </button>

              <p style="font-size: 0.85rem; color: #6b7280;">
                Secure payment powered by Razorpay.
              </p>
            </div>
          `;
        }

        // Confirmed Free Registration View: the full ticket is shown here whether or
        // not the confirmation email went out, so the participant can always save it.
        const ticket = data.ticket || {};
        const event = data.event || {};
        const email = data.email || {};
        const qrSrc = typeof ticket.qrCodeDataUrl === 'string' && ticket.qrCodeDataUrl.indexOf('data:image/png;base64,') === 0
          ? ticket.qrCodeDataUrl
          : '';
        const ticketRef = String(ticket.id || '').slice(0, 8).toUpperCase();
        const eventTitle = event.festName ? `${event.name} · ${event.festName}` : (event.name || '');
        const when = [event.date ? new Date(`${event.date}T00:00:00Z`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '', event.time || '']
          .filter(Boolean)
          .join(' · ');
        const emailNote = email.sent
          ? `We've also emailed this ticket to <strong>${this.escapeHtml((data.participant || {}).email || 'you')}</strong>.`
          : `<strong>Save this ticket now</strong>: we couldn't email it to you. Download the QR code or take a screenshot.`;

        return `
          <div class="success-card">
            <div class="success-icon-badge">&#10003;</div>
            <h3 class="success-title">You're registered!</h3>
            <p class="success-description">Show this QR code at the entry gate. It can be used once.</p>

            <div class="qr-mock-box">
              ${qrSrc
                ? `<img class="qr-image" src="${this.escapeHtml(qrSrc)}" alt="Entry QR code" width="220" height="220" />`
                : `<div class="qr-token-label">${this.escapeHtml(ticket.qrToken || '')}</div>`}
              ${qrSrc
                ? `<a class="btn-download" href="${this.escapeHtml(qrSrc)}" download="ticket-${this.escapeHtml(ticketRef || 'nitic')}.png">Download ticket QR</a>`
                : ''}
            </div>

            <div class="ticket-box">
              ${eventTitle ? `<div class="ticket-row"><span class="ticket-label">Event</span><span class="ticket-value">${this.escapeHtml(eventTitle)}</span></div>` : ''}
              ${when ? `<div class="ticket-row"><span class="ticket-label">When</span><span class="ticket-value">${this.escapeHtml(when)}</span></div>` : ''}
              ${event.venue ? `<div class="ticket-row"><span class="ticket-label">Venue</span><span class="ticket-value">${this.escapeHtml(event.venue)}</span></div>` : ''}
              ${(data.participant || {}).name ? `<div class="ticket-row"><span class="ticket-label">Attendee</span><span class="ticket-value">${this.escapeHtml(data.participant.name)}</span></div>` : ''}
              <div class="ticket-row">
                <span class="ticket-label">Ticket</span>
                <span class="ticket-value">${this.escapeHtml(ticketRef || 'N/A')}</span>
              </div>
            </div>

            <p class="email-note ${email.sent ? '' : 'email-note-warn'}">${emailNote}</p>
            <button id="btn-register-another" class="btn-secondary">Register Another Participant</button>
          </div>
        `;
      }

      /**
       * Lets the host fest website react to a registration, e.g.
       *   document.addEventListener('nitic:registered', (e) => console.log(e.detail));
       * detail is the API's `data` plus `paymentRequired` and `eventId`.
       */
      emitRegistered(result) {
        try {
          const detail = Object.assign({}, result.data || {}, {
            eventId: this.eventId,
            paymentRequired: Boolean(result.paymentRequired)
          });
          const target = this.container || document;
          target.dispatchEvent(new CustomEvent('nitic:registered', { detail, bubbles: true, composed: true }));
        } catch (err) {
          console.error('[EventRegistrationWidget] Failed to dispatch nitic:registered', err);
        }
      }

      escapeHtml(str) {
        if (str === null || str === undefined) return '';
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#039;');
      }
    }

    function initFromScript(script) {
      if (!script || script.dataset.niticInitialized === 'true') return;

      const eventId = script.getAttribute('data-event-id');
      if (!eventId) return;

      const target = script.getAttribute('data-target') || '';
      const apiBase = script.getAttribute('data-api-base') || '';
      const mode = script.getAttribute('data-mode') || 'popup';
      const buttonText = script.getAttribute('data-button-text') || 'Register Now';
      const buttonColor = script.getAttribute('data-button-color') || '#2563eb';
      const buttonSize = script.getAttribute('data-button-size') || 'md';

      let mountElement = null;
      if (target) {
        if (script.parentNode && typeof script.parentNode.querySelectorAll === 'function') {
          const siblings = script.parentNode.querySelectorAll('[id]');
          for (let i = 0; i < siblings.length; i += 1) {
            if (siblings[i].id === target) {
              mountElement = siblings[i];
              break;
            }
          }
        }
        if (!mountElement) {
          mountElement = document.getElementById(target);
        }
      }

      if (!mountElement && script.parentNode) {
        mountElement = document.createElement('div');
        if (target) {
          mountElement.id = target;
        }
        script.parentNode.insertBefore(mountElement, script);
      }

      if (!mountElement) return;

      script.dataset.niticInitialized = 'true';
      window.EventRegistrationWidget.init({
        eventId,
        target,
        mountElement,
        apiBase,
        mode,
        buttonText,
        buttonColor,
        buttonSize
      });
    }

    function autoInitAll(preferredScript) {
      const run = () => {
        if (preferredScript) {
          initFromScript(preferredScript);
        }
        document.querySelectorAll('script[data-event-id]').forEach(initFromScript);
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run, { once: true });
      } else {
        run();
      }
    }

    window.EventRegistrationWidget = {
      init: function (config) {
        return new EventRegistrationWidget(config);
      },
      _autoInit: autoInitAll
    };
  }

  window.EventRegistrationWidget._autoInit(document.currentScript || null);
})();
