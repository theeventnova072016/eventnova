'use client';

import { useEffect, useMemo, useState } from 'react';
import HomePageHeader from './home-page-header';
import WhatsAppButton from './whatsapp-button';
import ReachMe from './reach-me';
import ShareTemplateButton from './share-template-button';
import { DigitalInvitationTeaser } from './digital-invitation-components';
import { InvitationRequestDialog } from './invitation-request-dialog';

const collectionFilters = [
  { value: 'all', label: 'All' },
  { value: 'wedding', label: 'Wedding' },
  { value: 'birthday', label: 'Birthdays' },
  { value: 'events', label: 'Events' },
];

const occasions = [
  { value: 'all', label: 'All designs' },
  { value: 'wedding', label: 'Weddings' },
  { value: 'birthday', label: 'Birthdays' },
  { value: 'events', label: 'Events' },
];

export function InvitationCatalog({ templates, query = '', variant = 'home' }) {
  const isCollectionPage = variant === 'collection';
  const [occasion, setOccasion] = useState('all');
  const filteredTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return templates.filter((template) => {
      const matchesOccasion = occasion === 'all' || template.category.toLowerCase() === occasion;
      const searchText = `${template.name} ${template.style} ${template.category}`.toLowerCase();
      return matchesOccasion && (!normalizedQuery || searchText.includes(normalizedQuery));
    });
  }, [occasion, query, templates]);

  return (
    <section className={`events-section invitation-catalog${isCollectionPage ? ' invitation-catalog-page' : ''}`} id="invitation-templates" aria-labelledby="invitation-title">
      {isCollectionPage ? (
        <header className="invitation-collection-intro">
          <div className="invitation-collection-eyebrow">THE COLLECTION</div>
          <h1 id="invitation-title">Our invitation templates<br /><em>for every celebration</em></h1>
          <p>Every design is a complete invitation, ready to explore. Open a preview to see how it looks and feels on your guests’ phones.</p>
        </header>
      ) : (
        <div className="section-heading">
          <div>
            <div className="eyebrow blue-eyebrow">WEDDINGS, BIRTHDAYS & GATHERINGS</div>
            <h2 id="invitation-title">Find your <em>invitation.</em></h2>
          </div>
          <span className="text-link">{templates.length} designs to explore</span>
        </div>
      )}

      <div className={`occasion-filters${isCollectionPage ? ' invitation-collection-filters' : ''}`} role="group" aria-label="Filter invitation designs">
        {(isCollectionPage ? collectionFilters : occasions).map((item) => (
          <button
            key={item.value}
            type="button"
            className={`occasion-filter${occasion === item.value ? ' is-active' : ''}`}
            aria-pressed={occasion === item.value}
            onClick={() => setOccasion(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={`event-grid invitation-grid${isCollectionPage ? ' invitation-phone-grid' : ''}`}>
        {filteredTemplates.map((template, index) => (
          isCollectionPage ? (
            <article className="invitation-phone-card" key={template.href}>
              <a className="invitation-phone-stage" href={template.href} target="_blank" rel="noreferrer" aria-label={`Live preview of ${template.name}`}>
                <span className="invitation-category-tag">{template.category.toUpperCase()}</span>
                <span className="invitation-phone">
                  <span className="invitation-phone-screen"><img src={template.image} alt={`${template.name} invitation preview`} loading={index < 3 ? 'eager' : 'lazy'} /></span>
                </span>
                <span className="invitation-preview-hint">TAP TO PREVIEW <span aria-hidden="true">↗</span></span>
              </a>
              <div className="invitation-phone-details">
                <h2><a href={template.href}>{template.name}</a></h2>
                <p>{template.style}</p>
                <div className="invitation-phone-actions">
                  <a className="invitation-live-preview" href={template.href} target="_blank" rel="noreferrer">Live preview <span aria-hidden="true">↗</span></a>
                  <a className="invitation-order-link" href={`/order?design=${encodeURIComponent(template.name)}`}>Order now <span aria-hidden="true">↗</span></a>
                  <ShareTemplateButton title={template.name} url={template.href} />
                </div>
              </div>
            </article>
          ) : (
            <article className="event-card invitation-template-card" key={template.href}>
              <a className="event-image" href={template.href} aria-label={`Preview ${template.name}`}>
                <img src={template.image} alt={`${template.name} ${template.category.toLowerCase()} invitation preview`} loading="lazy" />
                <span className="image-chip">INVITATION DESIGN</span>
                <span className="date-tile"><b>↗</b><small>VIEW</small></span>
              </a>
              <div className="event-info">
                <div className="event-type">{template.category.toUpperCase()} INVITATION</div>
                <h3><a href={template.href}>{template.name}</a></h3>
                <div className="event-meta"><span>{template.style}</span><span>Preview design ↗</span></div>
                <a className="invitation-order-link" href={`/order?design=${encodeURIComponent(template.name)}`}>Order now <span aria-hidden="true">↗</span></a>
              </div>
            </article>
          )
        ))}
      </div>

      {filteredTemplates.length === 0 && (
        <div className="empty-state" role="status">No invitation designs match that filter. Try another search.</div>
      )}
    </section>
  );
}

export default function EventNovaLandingClient({ markup, heroImage, templates, contactEmail, whatsappNumber }) {
  const [query, setQuery] = useState('');
  const [requestOpen, setRequestOpen] = useState(false);
  const beforeMarker = markup.split('<!-- invitation-template-catalog -->')[0];
  const afterMarker = markup.split('<!-- invitation-template-catalog -->')[1] || '';
  const mainStart = beforeMarker.indexOf('<main id="top">');
  const announcementHtml = beforeMarker.slice(0, mainStart);
  const mainHtml = `${beforeMarker.slice(mainStart).replace('__INVITATION_HERO_IMAGE__', heroImage)}</main>`;
  const afterHtml = `<main id="top">${afterMarker}`;
  const footerStart = afterHtml.indexOf('<footer');
  const beforeFooterHtml = footerStart === -1 ? afterHtml : afterHtml.slice(0, footerStart);
  const footerHtml = footerStart === -1 ? '' : afterHtml.slice(footerStart);

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    if (currentUrl.searchParams.get('request') === '1') {
      window.setTimeout(() => setRequestOpen(true), 0);
      currentUrl.searchParams.delete('request');
      window.history.replaceState({}, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
    }

    const searchForm = document.querySelector('#search-form');
    const searchInput = document.querySelector('#event-search');
    const requestButtons = document.querySelectorAll('#open-invitation-request, [data-open-invitation-request]');
    const newsletter = document.querySelector('#newsletter-form');
    const toast = document.querySelector('#toast');
    let toastTimer;

    const submitSearch = (event) => {
      event.preventDefault();
      document.querySelector('#invitation-templates')?.scrollIntoView({ behavior: 'smooth' });
    };
    const updateQuery = (event) => setQuery(event.currentTarget.value);
    const handlePopularSearch = (event) => {
      const button = event.target.closest('button[data-query]');
      if (!button) return;
      setQuery(button.dataset.query);
      document.querySelector('#invitation-templates')?.scrollIntoView({ behavior: 'smooth' });
    };
    const handleRequestClick = () => setRequestOpen(true);
    const submitNewsletter = (event) => {
      event.preventDefault();
      event.currentTarget.reset();
      toast.textContent = 'You’re on the list. Watch your inbox!';
      toast.classList.add('show');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
    };

    searchForm?.addEventListener('submit', submitSearch);
    searchInput?.addEventListener('input', updateQuery);
    document.querySelector('.popular')?.addEventListener('click', handlePopularSearch);
    requestButtons.forEach((button) => button.addEventListener('click', handleRequestClick));
    newsletter?.addEventListener('submit', submitNewsletter);

    return () => {
      searchForm?.removeEventListener('submit', submitSearch);
      searchInput?.removeEventListener('input', updateQuery);
      document.querySelector('.popular')?.removeEventListener('click', handlePopularSearch);
      requestButtons.forEach((button) => button.removeEventListener('click', handleRequestClick));
      newsletter?.removeEventListener('submit', submitNewsletter);
      window.clearTimeout(toastTimer);
    };
  }, []);

  return (
    <div id="eventnova">
      <div dangerouslySetInnerHTML={{ __html: announcementHtml }} />
      <HomePageHeader onRequest={() => setRequestOpen(true)} />
      <div dangerouslySetInnerHTML={{ __html: mainHtml }} />
      <InvitationCatalog templates={templates} query={query} />
      <DigitalInvitationTeaser templates={templates} />
      <div dangerouslySetInnerHTML={{ __html: beforeFooterHtml }} />
      <ReachMe variant="strip" contactEmail={contactEmail} whatsappNumber={whatsappNumber} />
      <div dangerouslySetInnerHTML={{ __html: footerHtml }} />
      <InvitationRequestDialog open={requestOpen} onClose={() => setRequestOpen(false)} contactEmail={contactEmail} />
      <WhatsAppButton phoneNumber={whatsappNumber} />
    </div>
  );
}
