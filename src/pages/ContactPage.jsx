import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useSite } from '../context/SiteContext';
import { applySeoMeta } from '../lib/seo';
import { buildWhatsAppUrl } from '../lib/sanitize';

const PACKAGE_OPTIONS = [
  'Full Shopify Store Build',
  'Store Redesign & CRO',
  'Custom Liquid, Speed & Technical Fixes',
  'General Shopify Consultation'
];

export default function ContactPage() {
  const { settings, pages } = useSite();
  const [searchParams] = useSearchParams();
  const initialType = searchParams.get('type') === 'audit' ? 'audit' : 'inquiry';
  const initialPkg = searchParams.get('package') || '';

  const [mode, setMode] = useState(initialType);
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    storeUrl: '',
    packageSelected: PACKAGE_OPTIONS.includes(initialPkg) ? initialPkg : PACKAGE_OPTIONS[0],
    mainGoal: '',
    message: '',
    consent: false,
    websiteHoney: '' // spam honeypot
  });

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    const pMeta = pages.contact || {};
    applySeoMeta({
      title: pMeta.meta_title || 'Contact & Free Audit',
      description: pMeta.meta_description,
      canonicalPath: '/contact',
      siteName: settings.brand_name
    });
  }, [pages.contact, settings.brand_name]);

  useEffect(() => {
    if (searchParams.get('type') === 'audit') {
      setMode('audit');
    }
    const pkgParam = searchParams.get('package');
    if (pkgParam && PACKAGE_OPTIONS.includes(pkgParam)) {
      setMode('inquiry');
      setFormState((prev) => ({ ...prev, packageSelected: pkgParam }));
    }
  }, [searchParams]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const sendOptionalEmailNotification = async (payloadSummary) => {
    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
    if (!accessKey) return;
    try {
      await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `CartCraft Studio (${mode === 'audit' ? 'Free Audit' : 'Project Inquiry'})`,
          from_name: formState.fullName || 'Website Visitor',
          replyto: formState.email,
          ...payloadSummary
        })
      });
    } catch {
      // Non-blocking notification
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (formState.websiteHoney) {
      setFeedback({ type: 'error', text: 'Submission blocked.' });
      return;
    }

    if (!formState.fullName.trim() || !formState.email.trim()) {
      setFeedback({ type: 'error', text: 'Please enter your name and email address.' });
      return;
    }

    if (!formState.consent) {
      setFeedback({ type: 'error', text: 'Please confirm the privacy consent box before submitting.' });
      return;
    }

    if (mode === 'audit' && !formState.storeUrl.trim()) {
      setFeedback({ type: 'error', text: 'Please provide your Shopify store URL for a free audit.' });
      return;
    }

    setSubmitting(true);

    try {
      if (isSupabaseConfigured && supabase) {
        if (mode === 'audit') {
          const { error } = await supabase.from('store_audits').insert([
            {
              full_name: formState.fullName.trim(),
              email: formState.email.trim(),
              store_url: formState.storeUrl.trim(),
              main_goal: formState.mainGoal.trim(),
              notes: formState.message.trim(),
              status: 'New'
            }
          ]);
          if (error) throw error;
        } else {
          const { error } = await supabase.from('inquiries').insert([
            {
              full_name: formState.fullName.trim(),
              email: formState.email.trim(),
              store_url: formState.storeUrl.trim(),
              package_selected: formState.packageSelected,
              message: formState.message.trim(),
              source_page: '/contact',
              status: 'New'
            }
          ]);
          if (error) throw error;
        }
      }

      await sendOptionalEmailNotification({
        email: formState.email.trim(),
        store_url: formState.storeUrl.trim(),
        package: formState.packageSelected,
        message: formState.message.trim() || formState.mainGoal.trim()
      });

      setFeedback({
        type: 'success',
        text:
          mode === 'audit'
            ? 'Thank you. Your free store audit request has been received.'
            : 'Thank you. Your project inquiry has been received and will be reviewed shortly.'
      });

      setFormState((prev) => ({
        ...prev,
        fullName: '',
        email: '',
        storeUrl: '',
        mainGoal: '',
        message: '',
        consent: false
      }));
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Could not submit form right now. Please try again or reach out via WhatsApp.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hi CartCraft Studio, I am interested in ${formState.packageSelected || 'a Shopify project'}.`
  );

  return (
    <section className="section-block">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">Contact</span>
          <h1>Start a Conversation With CartCraft Studio</h1>
          <p className="text-muted">
            Tell us about your Shopify store build, redesign, speed/Liquid issue, or request a free store review.
          </p>
          <div className="filter-bar" style={{ marginTop: '16px', marginBottom: 0 }}>
            <button
              type="button"
              className={`filter-pill ${mode === 'inquiry' ? 'filter-pill--active' : ''}`}
              onClick={() => {
                setMode('inquiry');
                setFeedback(null);
              }}
            >
              Project Inquiry / Quote
            </button>
            <button
              type="button"
              className={`filter-pill ${mode === 'audit' ? 'filter-pill--active' : ''}`}
              onClick={() => {
                setMode('audit');
                setFeedback(null);
              }}
            >
              Free Store Audit
            </button>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          <form className="form-card" onSubmit={handleSubmit} noValidate>
            {feedback && (
              <div
                className={`alert-box ${
                  feedback.type === 'success' ? 'alert-success' : 'alert-error'
                }`}
                role="status"
              >
                {feedback.text}
              </div>
            )}

            {/* Honeypot field for basic bot filtering */}
            <div style={{ display: 'none' }} aria-hidden="true">
              <label htmlFor="websiteHoney">Website</label>
              <input
                id="websiteHoney"
                name="websiteHoney"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={formState.websiteHoney}
                onChange={handleChange}
              />
            </div>

            <div className="form-grid form-grid--2">
              <div className="form-group">
                <label htmlFor="fullName">Your Name *</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  required
                  className="form-control"
                  placeholder="Alex Morgan"
                  value={formState.fullName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  className="form-control"
                  placeholder="alex@brand.com"
                  value={formState.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '16px' }}>
              <label htmlFor="storeUrl">
                Shopify Store URL {mode === 'audit' ? '*' : '(Optional)'}
              </label>
              <input
                id="storeUrl"
                name="storeUrl"
                type="text"
                required={mode === 'audit'}
                className="form-control"
                placeholder="https://yourstore.myshopify.com"
                value={formState.storeUrl}
                onChange={handleChange}
              />
            </div>

            {mode === 'inquiry' ? (
              <>
                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label htmlFor="packageSelected">Scope / Package Interest</label>
                  <select
                    id="packageSelected"
                    name="packageSelected"
                    className="form-control"
                    value={formState.packageSelected}
                    onChange={handleChange}
                  >
                    {PACKAGE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label htmlFor="message">Project Details & Goals</label>
                  <textarea
                    id="message"
                    name="message"
                    className="form-control"
                    placeholder="Share what you want to build, redesign, or fix..."
                    value={formState.message}
                    onChange={handleChange}
                  />
                </div>
              </>
            ) : (
              <>
                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label htmlFor="mainGoal">Main Focus Area</label>
                  <input
                    id="mainGoal"
                    name="mainGoal"
                    type="text"
                    className="form-control"
                    placeholder="e.g., Mobile UX, speed, product page flow, custom Liquid"
                    value={formState.mainGoal}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label htmlFor="message">Additional Notes</label>
                  <textarea
                    id="message"
                    name="message"
                    className="form-control"
                    placeholder="Any specific pages or issues you want us to look at..."
                    value={formState.message}
                    onChange={handleChange}
                  />
                </div>
              </>
            )}

            <div className="consent-row" style={{ marginTop: '18px' }}>
              <input
                id="consent"
                name="consent"
                type="checkbox"
                checked={formState.consent}
                onChange={handleChange}
              />
              <label htmlFor="consent">
                I agree to the{' '}
                <Link to="/privacy-policy" style={{ textDecoration: 'underline', color: 'var(--color-forest)' }}>
                  Privacy Policy
                </Link>{' '}
                and consent to CartCraft Studio responding to my request.
              </label>
            </div>

            <div style={{ marginTop: '22px' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting
                  ? 'Sending...'
                  : mode === 'audit'
                  ? 'Submit Audit Request'
                  : 'Send Inquiry'}
              </button>
            </div>
          </form>

          <aside className="card" style={{ padding: '28px' }}>
            <div>
              <span className="card-badge">Direct Channels</span>
              <h2>Prefer Direct Contact?</h2>
              <p className="text-muted">
                Reach out directly if you have a quick question or want to share store details right away.
              </p>
              <ul className="feature-list">
                {settings.email && (
                  <li>
                    <strong>Email:</strong>{' '}
                    <a href={`mailto:${settings.email}`} style={{ textDecoration: 'underline' }}>
                      {settings.email}
                    </a>
                  </li>
                )}
                {settings.whatsapp_number && (
                  <li>
                    <strong>WhatsApp:</strong> {settings.whatsapp_number}
                  </li>
                )}
                {settings.linkedin_url && (
                  <li>
                    <strong>LinkedIn:</strong>{' '}
                    <a
                      href={settings.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'underline' }}
                    >
                      CartCraft Studio on LinkedIn
                    </a>
                  </li>
                )}
                <li>
                  <strong>Experience:</strong> {settings.experience_label || '2 Years Shopify Experience'}
                </li>
              </ul>
            </div>

            {settings.whatsapp_number && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary"
              >
                Chat on WhatsApp
              </a>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
