export const faqItems = [
  ['What is a digital invitation?', 'It is a complete invitation experience shared by link. Guests can open it on their phone to see the event details, schedule, map, and the invitation’s interactive sections.'],
  ['Can guests RSVP directly?', 'Yes. RSVP is part of the invitation experience. For invitations connected to your guest list, responses can be saved against each guest.'],
  ['Will the invitation look good on phones?', 'Yes. The invitations are designed for mobile screens and adapt to desktop browsers too. You can open a live preview before choosing a design.'],
  ['Do guests need an app or account?', 'No. Guests open the invitation link in their browser. They do not need to install an app or create an EventNova account.'],
  ['What does a digital invitation cost?', 'Signature is Rs. 5,000 one time. Bespoke is Rs. 15,000 one time. Both packages include hosting and revisions.'],
  ['Can you design something completely new?', 'Yes. Bespoke starts from a new creative direction, with custom colours, motifs, artwork, and sections shaped around your celebration.'],
  ['How soon will it be ready?', 'Signature invitations are ready within three days after we receive the required details. Bespoke timing is agreed with you after we discuss the brief.'],
];

export function DigitalFaq({ standalone = false }) {
  return (
    <section className={`digital-faq${standalone ? ' digital-faq-standalone' : ''}`} id="questions" aria-labelledby="digital-faq-title">
      <div className="digital-section-heading">
        <div className="digital-eyebrow">GOOD TO KNOW</div>
        <h2 id="digital-faq-title">Questions,<br /><em>answered</em></h2>
      </div>
      <div className="digital-faq-list">
        {faqItems.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}
      </div>
    </section>
  );
}
