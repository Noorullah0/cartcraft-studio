import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applySeoMeta } from '../lib/seo';

export default function NotFoundPage() {
  useEffect(() => {
    applySeoMeta({
      title: 'Page Not Found (404)',
      description: 'The requested page could not be found.',
      canonicalPath: '/404'
    });
  }, []);

  return (
    <section className="section-block">
      <div className="container" style={{ textAlign: 'center', maxWidth: '620px' }}>
        <span className="eyebrow">404</span>
        <h1>Page Not Found</h1>
        <p className="text-muted">
          The page you are looking for may have moved or does not exist.
        </p>
        <div className="hero-actions" style={{ justifyContent: 'center' }}>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
          <Link to="/portfolio" className="btn btn-secondary">View Portfolio</Link>
        </div>
      </div>
    </section>
  );
}
