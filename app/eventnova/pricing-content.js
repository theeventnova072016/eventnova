import Link from 'next/link';
import RequestInvitationLink from './request-invitation-link';

const plans = [
  {
    number: '01',
    name: 'Explore the collection',
    price: 'Free',
    note: 'Browse at your own pace',
    description: 'Find an invitation that fits your celebration before you decide what comes next.',
    features: ['Browse wedding, birthday, and event designs', 'Preview invitation pages', 'No account needed to explore'],
    action: 'Browse invitations',
    href: '/invitations',
  },
  {
    number: '02',
    name: 'Personalised invitation',
    price: 'From Rs. 5,000',
    note: 'Hosting and revisions included',
    description: 'Tell us about your event and the invitation style you have in mind.',
    features: ['Choose a design from the collection', 'Share your event details and preferences', 'Confirm the scope and price with us'],
    featured: true,
    action: 'Request your invitation',
  },
  {
    number: '03',
    name: 'Custom invitation',
    price: 'Custom quote',
    note: 'A creative direction of your own',
    description: 'Bring us your idea, colors, and inspiration for a more personal conversation.',
    features: ['Discuss the occasion and visual direction', 'Share references and special details', 'Receive options for your brief'],
    action: 'Talk to our team',
    href: '/contact',
  },
];

export function PricingSection({ compact = false }) {
  return (
    <section className={`nova-pricing-section${compact ? ' nova-pricing-compact' : ''}`} id="pricing" aria-labelledby={compact ? 'home-pricing-title' : 'pricing-title'}>
      <div className="nova-pricing-heading">
        <span className="nova-pricing-eyebrow">A LOVELY PLACE TO BEGIN</span>
        <h2 id={compact ? 'home-pricing-title' : 'pricing-title'}>Choose the right way to <em>invite.</em></h2>
        <p>Explore the collection for free, then tell us what kind of invitation you need. We’ll share options and pricing for personalised work.</p>
      </div>
      <div className="nova-pricing-grid">
        {plans.map((plan) => (
          <article className={`nova-pricing-card${plan.featured ? ' is-featured' : ''}`} key={plan.number}>
            {plan.featured && <span className="nova-pricing-ribbon">A POPULAR PLACE TO START</span>}
            <div className="nova-pricing-number">{plan.number}</div>
            <h3>{plan.name}</h3>
            <p className="nova-pricing-note">{plan.note}</p>
            <div className="nova-pricing-price">{plan.price}</div>
            <p className="nova-pricing-description">{plan.description}</p>
            <ul>{plan.features.map((feature) => <li key={feature}><span aria-hidden="true">✳</span>{feature}</li>)}</ul>
            {plan.href ? (
              <Link className={`nova-pricing-action${plan.action === 'Browse invitations' ? ' nova-pricing-action-browse' : ''}`} href={plan.href}>{plan.action}<span aria-hidden="true">↗</span></Link>
            ) : (
              <RequestInvitationLink className="nova-pricing-action">{plan.action}<span aria-hidden="true">↗</span></RequestInvitationLink>
            )}
          </article>
        ))}
      </div>
      <p className="nova-pricing-footnote">Personalised and custom work is quoted after we learn about your occasion. Browsing the invitation collection is free.</p>
    </section>
  );
}

export function PricingQuestions() {
  const questions = [
    ['Is it free to browse?', 'Yes. You can explore the invitation collection and preview designs without an account.'],
    ['How do I get a price for a personalised invitation?', 'Send us your occasion and preferred design. We’ll follow up with the available options and pricing for your request.'],
    ['Do guests need to pay or sign up?', 'No. Guests can open a shared invitation in their browser without creating an account.'],
  ];
  return (
    <section className="nova-pricing-questions" aria-labelledby="pricing-questions-title">
      <div className="nova-pricing-questions-intro">
        <span className="nova-pricing-eyebrow">A FEW DETAILS, SEALED WITH CARE</span>
        <h2 id="pricing-questions-title">Before you <em>choose.</em></h2>
        <p>Good things begin with clarity. Here are a few quick notes to help you find the right invitation.</p>
        <div className="nova-pricing-envelope" aria-hidden="true"><span>✳</span><i /></div>
        <span className="nova-pricing-questions-caption">A little note from EventNova</span>
      </div>
      <div className="nova-pricing-question-list">
        {questions.map(([question, answer], index) => (
          <article key={question}>
            <span className="nova-pricing-question-number">0{index + 1}</span>
            <div><h3>{question}</h3><p>{answer}</p></div>
            <span className="nova-pricing-question-spark" aria-hidden="true">✳</span>
          </article>
        ))}
      </div>
    </section>
  );
}
