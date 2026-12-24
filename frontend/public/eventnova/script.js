const invitationCards=[...document.querySelectorAll('.invitation-template-card')];
let activeOccasion='all';
const searchInput=document.querySelector('#event-search');
const empty=document.querySelector('#empty-state');
const toast=document.querySelector('#toast');
function updateEvents(){const q=searchInput.value.trim().toLowerCase();let count=0;invitationCards.forEach(card=>{const matchOccasion=activeOccasion==='all'||card.dataset.occasion===activeOccasion;const matchQuery=!q||card.textContent.toLowerCase().includes(q);card.hidden=!(matchOccasion&&matchQuery);if(!card.hidden)count++;});empty.style.display=count?'none':'block';}
document.querySelector('#search-form').addEventListener('submit',e=>{e.preventDefault();updateEvents();document.querySelector('#invitation-templates').scrollIntoView({behavior:'smooth'});});
searchInput.addEventListener('input',updateEvents);
document.querySelectorAll('.popular button').forEach(button=>button.addEventListener('click',()=>{searchInput.value=button.dataset.query;updateEvents();document.querySelector('#invitation-templates').scrollIntoView({behavior:'smooth'});}));
document.querySelectorAll('.heart').forEach(button=>button.addEventListener('click',e=>{e.preventDefault();button.classList.toggle('saved');button.textContent=button.classList.contains('saved')?'♥':'♡';showToast(button.classList.contains('saved')?'Event saved to your list':'Removed from your saved events');}));
document.querySelector('#newsletter-form').addEventListener('submit',e=>{e.preventDefault();e.currentTarget.reset();showToast('You’re on the list. Watch your inbox!');});
function showToast(message){toast.textContent=message;toast.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>toast.classList.remove('show'),2600);}

const requestDialog=document.querySelector('#invitation-request-modal');
document.querySelector('#open-invitation-request')?.addEventListener('click',()=>requestDialog.showModal());
document.querySelector('#close-invitation-request')?.addEventListener('click',()=>requestDialog.close());
requestDialog?.addEventListener('click',event=>{if(event.target===requestDialog)requestDialog.close();});
document.querySelector('#invitation-request-form')?.addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.currentTarget;
  const fields=new FormData(form);
  const body=[
    `Name: ${fields.get('name')}`,
    `Email: ${fields.get('email')}`,
    `Occasion: ${fields.get('occasion')}`,
    `Event date: ${fields.get('date')||'Not decided yet'}`,
    `Style and details: ${fields.get('details')||'Not provided'}`
  ].join('\n');
  const subject=encodeURIComponent(`Invitation request: ${fields.get('occasion')}`);
  const message=encodeURIComponent(body);
  const recipient=form.dataset.contactEmail;
  document.querySelector('#request-form-status').textContent='Your email app will open with your request. Review it, then press send.';
  window.location.href=`mailto:${recipient}?subject=${subject}&body=${message}`;
});

// Reveal story beats as they enter view, while keeping a useful no-JS fallback.
document.getElementById('eventnova')?.classList.add('js-ready');
const revealTargets=[
  ...document.querySelectorAll('.hero-copy,.hero-art,.events-section .section-heading,.category-bar,.event-card,.organizer-copy,.organizer-visual,.newsletter>div,.newsletter-form')
];
revealTargets.forEach((el,index)=>{el.classList.add('reveal');if(el.classList.contains('event-card'))el.style.setProperty('--reveal-delay',`${(index%4)*110}ms`);});
if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}}),{threshold:.14,rootMargin:'0px 0px -35px 0px'});
  revealTargets.forEach(el=>revealObserver.observe(el));
}else revealTargets.forEach(el=>el.classList.add('is-visible'));

// Thin reading progress cue and a softly responsive hero light.
const progress=document.createElement('div');progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');document.getElementById('eventnova')?.prepend(progress);
const header=document.querySelector('.site-header');
let scrollTick=false;
function updateScrollState(){
  const maxScroll=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.transform=`scaleX(${maxScroll>0?window.scrollY/maxScroll:0})`;
  header.classList.toggle('is-scrolled',window.scrollY>16);
  const art=document.querySelector('.hero-art');
  if(art && window.scrollY<window.innerHeight)art.style.setProperty('--art-shift',`${Math.min(window.scrollY*.075,34)}px`);
  scrollTick=false;
}
window.addEventListener('scroll',()=>{if(!scrollTick){window.requestAnimationFrame(updateScrollState);scrollTick=true;}},{passive:true});
updateScrollState();
const hero=document.querySelector('.hero');
if(hero && matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  hero.addEventListener('pointermove',event=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--glow-x',`${(event.clientX-r.left)/r.width*100}%`);hero.style.setProperty('--glow-y',`${(event.clientY-r.top)/r.height*100}%`);});
  hero.addEventListener('pointerleave',()=>{hero.style.setProperty('--glow-x','80%');hero.style.setProperty('--glow-y','35%');});
}

// Mobile navigation opens as a compact, accessible panel.
const menuButton=document.querySelector('.menu-toggle');
const nav=document.querySelector('.main-nav');
menuButton.setAttribute('aria-expanded','false');
menuButton.setAttribute('aria-controls','main-navigation');
nav.id='main-navigation';
menuButton.addEventListener('click',()=>{
  const isOpen=nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded',String(isOpen));
  menuButton.textContent=isOpen?'×':'☰';
});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');menuButton.textContent='☰';}));

// Photo cards ease toward the pointer for a subtle tactile response.
if(matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelectorAll('.event-card').forEach(card=>{
    card.addEventListener('pointermove',event=>{const r=card.getBoundingClientRect();const x=(event.clientX-r.left)/r.width-.5;const y=(event.clientY-r.top)/r.height-.5;card.style.transform=`translateY(-7px) rotateX(${(-y*3).toFixed(2)}deg) rotateY(${(x*4).toFixed(2)}deg)`;});
    card.addEventListener('pointerleave',()=>{card.style.transform='';});
  });
}

// Occasion filters keep invitation designs on the same page as event categories.
document.querySelectorAll('.occasion-filter').forEach(button=>button.addEventListener('click',()=>{document.querySelector('.occasion-filter.is-active')?.classList.remove('is-active');button.classList.add('is-active');document.querySelectorAll('.occasion-filter').forEach(filter=>filter.setAttribute('aria-pressed',String(filter===button)));activeOccasion=button.dataset.occasion;updateEvents();}));
