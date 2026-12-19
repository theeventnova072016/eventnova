const cards=[...document.querySelectorAll('.event-card')];
const searchInput=document.querySelector('#event-search');
const empty=document.querySelector('#empty-state');
const toast=document.querySelector('#toast');
let activeCategory='all';
function updateEvents(){const q=searchInput.value.trim().toLowerCase();let count=0;cards.forEach(card=>{const tags=card.dataset.tags;const matchCategory=activeCategory==='all'||tags.includes(activeCategory);const matchQuery=!q||card.textContent.toLowerCase().includes(q)||tags.includes(q);card.hidden=!(matchCategory&&matchQuery);if(!card.hidden)count++;});empty.style.display=count?'none':'block';}
document.querySelectorAll('.category').forEach(button=>button.addEventListener('click',()=>{document.querySelector('.category.active')?.classList.remove('active');button.classList.add('active');activeCategory=button.dataset.category;updateEvents();}));
document.querySelector('#search-form').addEventListener('submit',e=>{e.preventDefault();updateEvents();document.querySelector('#events').scrollIntoView({behavior:'smooth'});});
searchInput.addEventListener('input',updateEvents);
document.querySelectorAll('.popular button').forEach(button=>button.addEventListener('click',()=>{searchInput.value=button.dataset.query;updateEvents();document.querySelector('#events').scrollIntoView({behavior:'smooth'});}));
document.querySelectorAll('.heart').forEach(button=>button.addEventListener('click',e=>{e.preventDefault();button.classList.toggle('saved');button.textContent=button.classList.contains('saved')?'♥':'♡';showToast(button.classList.contains('saved')?'Event saved to your list':'Removed from your saved events');}));
document.querySelector('#newsletter-form').addEventListener('submit',e=>{e.preventDefault();e.currentTarget.reset();showToast('You’re on the list. Watch your inbox!');});
function showToast(message){toast.textContent=message;toast.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>toast.classList.remove('show'),2600);}

// Reveal story beats as they enter view, while keeping a useful no-JS fallback.
document.documentElement.classList.add('js-ready');
const revealTargets=[
  ...document.querySelectorAll('.hero-copy,.hero-art,.events-section .section-heading,.category-bar,.event-card,.organizer-copy,.organizer-visual,.newsletter>div,.newsletter-form')
];
revealTargets.forEach((el,index)=>{el.classList.add('reveal');if(el.classList.contains('event-card'))el.style.setProperty('--reveal-delay',`${(index%4)*110}ms`);});
if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target);}}),{threshold:.14,rootMargin:'0px 0px -35px 0px'});
  revealTargets.forEach(el=>revealObserver.observe(el));
}else revealTargets.forEach(el=>el.classList.add('is-visible'));

// Thin reading progress cue and a softly responsive hero light.
const progress=document.createElement('div');progress.className='scroll-progress';progress.setAttribute('aria-hidden','true');document.body.prepend(progress);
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
