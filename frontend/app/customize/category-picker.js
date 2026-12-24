'use client';

import { useState } from 'react';
import InvitationCustomizer from './[...slug]/preview-client';

export default function CustomizeCategoryPicker({ templates }) {
  const [selected, setSelected] = useState(null);
  return <main className="customizer-shell">
    <header className="customizer-header"><a href="/personalize" className="customizer-back">← Personalize</a><img src="/eventnova-header-logo.png" alt="EventNova" className="customizer-brand-logo" /><span>INVITATION CUSTOMIZER</span></header>
    <div className="customizer-content">
      <nav className="customize-category-tabs" aria-label="Invitation category">{templates.map((template) => <button type="button" key={template.category} className={selected?.category === template.category ? 'is-active' : ''} onClick={() => setSelected(template)}>{template.category}</button>)}</nav>
      {!selected ? <div className="customize-category-empty">Choose Wedding, Birthday, or Events to begin personalizing.</div> : <InvitationCustomizer key={selected.href} template={{ ...selected, slug: selected.href.replace(/^\/invitations\//, '') }} />}
    </div>
  </main>;
}
