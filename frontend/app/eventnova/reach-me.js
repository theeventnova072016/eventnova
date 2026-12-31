import Link from 'next/link';

const introMessage = encodeURIComponent('Hi EventNova, I would like to know more about your invitations.');

export function whatsappHref(phoneNumber) {
  const number = phoneNumber?.replace(/\D/g, '');
  return number ? `https://wa.me/${number}?text=${introMessage}` : `https://wa.me/?text=${introMessage}`;
}

// The single "Get in touch" options path, used at the end of marketing
// pages (footer column, or a strip above the landing-page footer).
// The contact form stays on /contact; this only links to it.
export default function ReachMe({ contactEmail, whatsappNumber, variant = 'column' }) {
  const options = (
    <>
      <a className="reach-me-option reach-me-whatsapp" href={whatsappHref(whatsappNumber)} target="_blank" rel="noreferrer">
        WhatsApp <span aria-hidden="true">↗</span>
      </a>
      {contactEmail ? (
        <a className="reach-me-option reach-me-email" href={`mailto:${contactEmail}`}>
          {variant === 'strip' ? 'Email us' : contactEmail} <span aria-hidden="true">↗</span>
        </a>
      ) : null}
      <Link className="reach-me-option reach-me-message" href="/contact#contact-form">
        Send a message <span aria-hidden="true">↗</span>
      </Link>
    </>
  );

  if (variant === 'strip') {
    return (
      <section className="reach-me-strip" aria-labelledby="reach-me-title">
        <div className="reach-me-strip-copy">
          <span className="reach-me-eyebrow">GET IN TOUCH</span>
          <h2 id="reach-me-title">Reach me</h2>
          <p>Questions about a design, or planning something personal? Pick whichever way suits you.</p>
        </div>
        <div className="reach-me-options">{options}</div>
      </section>
    );
  }

  return (
    <div className="digital-footer-column digital-footer-connect reach-me-column">
      <span>REACH ME</span>
      <p className="reach-me-column-intro">Get in touch:</p>
      {options}
    </div>
  );
}
