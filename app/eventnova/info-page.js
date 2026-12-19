import Image from 'next/image';
import ContactForm from './contact-form';
import InfoPageHeader from './info-page-header';
import AnnouncementBar from './announcement-bar';
import RequestInvitationLink from './request-invitation-link';
import WhatsAppButton from './whatsapp-button';
import SiteFooter from './site-footer';
import { PageBreadcrumb } from '@/components/PageBreadcrumb';
import { templates } from '../template-data';
import aboutInvitationArt from './assets/about-invitation.svg';
import faqInvitationArt from './assets/faq-invitation.svg';
import contactInvitationArt from './assets/contact-invitation.svg';
import './eventnova.css';

const pageContent = {
  about: {
    pageLabel: 'About Us',
    eyebrow: 'A LITTLE ABOUT US',
    title: 'Made for the moments worth gathering for.',
    intro: 'EventNova brings beautifully considered invitations to weddings, birthdays, and all the occasions that feel better when shared.',
    sections: [
      ['Made for real moments', 'A wedding, a birthday, a family dinner, or a milestone worth remembering: the right invitation gives your guests a first glimpse of what the day will feel like.'],
      ['Find a design that feels like you', 'Browse invitation styles by occasion and mood, then open a design to see its details. We are building EventNova around clear choices and personal celebrations.'],
      ['Need a hand?', 'Tell us what you are celebrating and we will help you find a fitting design. Use the request button or email us at'],
    ],
  },
  help: {
    pageLabel: 'FAQ',
    eyebrow: 'HELP WITH YOUR INVITATION',
    title: 'Your invitation questions, answered.',
    intro: 'Find quick guidance on browsing designs, choosing an invitation, and sending us a request for your celebration.',
    sections: [
      ['How do I find an invitation?', 'Browse the collection and use the occasion filters or search box to narrow the designs. Choose a card to view its invitation page.'],
      ['Can I request a design for my event?', 'Yes. Select “Request your invitation” on the home page and share your occasion, date, and style preferences. Your email app will prepare a message for you to review and send.'],
      ['How can I contact EventNova?', 'Email us at'],
    ],
  },
  contact: {
    pageLabel: 'Contact Us',
    eyebrow: 'TELL US WHAT YOU’RE CELEBRATING',
    title: 'Let’s make your invitation personal.',
    intro: 'Share your occasion, date, and the feeling you want your invitation to capture. We’re here to help you find a lovely place to begin.',
    sections: [
      ['Get in touch', 'For invitation help, custom requests, or general questions, email us at'],
      ['Planning a celebration?', 'Tell us the occasion, date, and style you have in mind. We will help you find an invitation that suits the moment.'],
    ],
  },
  terms: {
    pageLabel: 'Terms',
    eyebrow: 'THE DETAILS',
    title: 'Terms of use.',
    intro: 'These terms describe the basic rules for using EventNova and its invitation browsing experience.',
    sections: [
      ['Using the site', 'You may browse EventNova for personal event planning. Please use the site lawfully and do not interfere with its operation, attempt unauthorized access, or misuse its content.'],
      ['Invitation designs', 'Design previews and descriptions are provided to help you choose an invitation. Availability, customization, and any fulfillment details are confirmed on the individual invitation or through our team.'],
      ['Requests and contact', 'Submitting a request through the site prepares an email draft in your email app. You choose whether to send it. A request is not confirmed until EventNova replies.'],
      ['Updates', 'We may update these terms as the site changes. Continued use of the site after an update means you accept the current version.'],
    ],
  },
  privacy: {
    pageLabel: 'Privacy',
    eyebrow: 'YOUR INFORMATION',
    title: 'Privacy at EventNova.',
    intro: 'We aim to collect only the information needed to help you explore invitations and respond to your questions.',
    sections: [
      ['Information you provide', 'When you prepare an invitation request, the form uses the details you enter to create an email draft on your device. The draft is sent only if you choose to send it from your email app.'],
      ['How information is used', 'If you contact us, we use the details in your message to respond and help with your request. We do not sell personal information.'],
      ['Your choices', 'You can browse the invitation catalog without submitting a request. For questions about a message you have sent us, contact'],
      ['Changes to this page', 'We may revise this page when our services or practices change. The current page describes the information practices for this site.'],
    ],
  },
};

const pageBanners = {
  about: { template: 'EventNova', image: aboutInvitationArt, imageAlt: 'An EventNova invitation card and envelope arranged on a soft blue backdrop.', kicker: 'THE STORY BEHIND THE INVITATION', caption: 'A little note that brings everyone together.' },
  help: { template: 'EventNova', image: faqInvitationArt, imageAlt: 'An invitation note with a short checklist to help guests get started.', kicker: 'A LITTLE HELP ALONG THE WAY', caption: 'The details, made easy.' },
  contact: { template: 'EventNova', image: contactInvitationArt, imageAlt: 'A sealed EventNova invitation with a personal message ready to send.', kicker: 'LET’S MAKE IT PERSONAL', caption: 'Tell us what you are celebrating.' },
  terms: { template: 'Zareen', kicker: 'CLEAR FROM THE START', caption: 'The small print, in plain language.' },
  privacy: { template: 'Mithril', kicker: 'YOUR STORY STAYS YOURS', caption: 'Your details deserve care.' },
};

export default function EventNovaInfoPage({ page }) {
  const content = pageContent[page];
  const banner = pageBanners[page];
  const bannerTemplate = templates.find((template) => template.name === banner.template);
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'ahmaddeveloper0370@gmail.com';

  return (
    <div id="eventnova" className={`nova-info-page${['about', 'help', 'contact'].includes(page) ? ' nova-centered-banner-page' : ''}`}>
      <AnnouncementBar />
      <InfoPageHeader />
      <main className="nova-info-main">
        <PageBreadcrumb items={[{ label: 'Home', href: '/' }, { label: content.pageLabel }]} />
        <section className={`nova-info-hero nova-info-hero-${page}`}>
          <div className="nova-info-hero-copy">
            <div className="nova-info-hero-kicker"><span aria-hidden="true">✳</span>{banner.kicker}</div>
            <h1>{content.title}</h1>
            <p className="nova-info-intro">{content.intro}</p>
            <div className="nova-info-hero-signoff"><span>✉</span><em>Every gathering starts with a note.</em></div>
          </div>
          <figure className="nova-info-hero-art">
            <Image
              src={banner.image || bannerTemplate.image}
              alt={banner.imageAlt || `${banner.template} invitation design`}
              fill
              priority
              sizes="(max-width: 900px) 90vw, 50vw"
            />
            <span className="nova-info-hero-photo-label">EVENTNOVA · {content.pageLabel.toUpperCase()}</span>
            <figcaption className="nova-info-hero-caption">
              <span>{banner.kicker}</span>
              <strong>{banner.caption}</strong>
            </figcaption>
            <div className="nova-info-envelope" aria-hidden="true">
              <span>A NOTE FOR YOU</span>
              <strong>{banner.template}</strong>
              <i>✳</i>
            </div>
          </figure>
          <span className="nova-info-hero-orbit" aria-hidden="true">✳</span>
        </section>

        <section className={`nova-info-details${page === 'about' ? ' nova-info-details-about' : ''}${page === 'contact' ? ' nova-info-details-contact' : ''}`} aria-labelledby="nova-info-details-title">
          <div className="nova-info-details-heading">
            <span>THE DETAILS</span>
            <h2 id="nova-info-details-title">A little more to know.</h2>
          </div>
          <div className="nova-info-sections">
            {content.sections.map(([heading, body], index) => (
              <article key={heading}>
                <span className="nova-info-section-number">{String(index + 1).padStart(2, '0')}</span>
                <h2>{heading}</h2>
                <p>{body}{['Need a hand?', 'How can I contact EventNova?', 'Your choices', 'Get in touch'].includes(heading) && <> <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.</>}</p>
              </article>
            ))}
          </div>
          {page === 'contact' ? (
            <ContactForm contactEmail={contactEmail} />
          ) : (
            <div className="nova-info-request-card">
              <div><span>WHEN THE MOMENT FEELS RIGHT</span><h2>Let’s find your invitation.</h2></div>
              <RequestInvitationLink className="button">Request your invitation <span>↗</span></RequestInvitationLink>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
      <WhatsAppButton phoneNumber={process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''} />
    </div>
  );
}
