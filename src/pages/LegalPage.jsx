import React, { useEffect } from 'react';
import { useSite } from '../context/SiteContext';
import { applySeoMeta } from '../lib/seo';

export default function LegalPage({ type }) {
  const { settings, pages } = useSite();
  const isPrivacy = type === 'privacy';
  const meta = isPrivacy ? pages['privacy-policy'] || {} : pages.terms || {};

  useEffect(() => {
    applySeoMeta({
      title: meta.meta_title || (isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'),
      description: meta.meta_description,
      canonicalPath: isPrivacy ? '/privacy-policy' : '/terms',
      siteName: settings.brand_name
    });
  }, [isPrivacy, meta, settings.brand_name]);

  return (
    <section className="section-block">
      <div className="container" style={{ maxWidth: '820px' }}>
        <span className="eyebrow">{settings.brand_name}</span>
        <h1>{isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}</h1>

        {isPrivacy ? (
          <>
            <p className="text-muted">
              CartCraft Studio respects your privacy. Information submitted through our inquiry or store audit forms (such as your name, email address, store URL, and project notes) is used solely to review and respond to your request.
            </p>
            <h3>Data Storage & Communication</h3>
            <p className="text-muted">
              We do not sell or rent your contact details to third parties. If you submit a form, we may respond via email or through your preferred communication channel.
            </p>
            <h3>Questions</h3>
            <p className="text-muted">
              To request updates or removal of your inquiry details, contact {settings.email || 'our studio email'}.
            </p>
          </>
        ) : (
          <>
            <p className="text-muted">
              By browsing CartCraft Studio or submitting a project inquiry or store audit request, you agree that all project scopes, timelines, and deliverables are confirmed in writing before work begins.
            </p>
            <h3>Informational Content</h3>
            <p className="text-muted">
              Information shared on this website is provided for general informational purposes regarding Shopify design, development, customization, and optimization services.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
