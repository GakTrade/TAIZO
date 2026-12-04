(() => {
  const $ = (s) => document.querySelector(s);
  const overlay = $('#entryOverlay');
  const openEntry = () => { overlay.classList.add('open'); overlay.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; $('#closeEntry').focus(); };
  const closeEntry = () => { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden','true'); document.body.style.overflow=''; };
  $('#enterButton').addEventListener('click', openEntry);
  $('#enterButtonBottom').addEventListener('click', openEntry);
  $('#closeEntry').addEventListener('click', closeEntry);
  $('#understoodButton').addEventListener('click', closeEntry);
  overlay.addEventListener('click', e => { if(e.target === overlay || e.target.classList.contains('entry-backdrop')) closeEntry(); });
  document.addEventListener('keydown', e => { if(e.key === 'Escape' && overlay.classList.contains('open')) closeEntry(); });

  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if(entry.isIntersecting){ entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
  }), {threshold:.12});
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  const preview = $('#dashboardPreview');
  let ticking = false;
  const motion = () => {
    if(!preview || window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 800) return;
    const rect = preview.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.max(-1, Math.min(1, (vh*.55 - (rect.top + rect.height*.5)) / (vh + rect.height*.5)));
    const rotate = 8 - progress * 7;
    const lift = 35 - progress * 18;
    preview.style.transform = 'rotateX('+rotate+'deg) translateY('+lift+'px) scale(.96)';
    ticking = false;
  };
  window.addEventListener('scroll', () => { if(!ticking){ requestAnimationFrame(motion); ticking=true; } }, {passive:true});
  window.addEventListener('resize', motion); motion();

  const stage = $('#logoStage');
  if(stage && window.matchMedia('(pointer:fine)').matches){
    stage.addEventListener('pointermove', e => {
      const r=stage.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
      stage.style.transform='perspective(500px) rotateY('+(x*16)+'deg) rotateX('+(-y*16)+'deg)';
    });
    stage.addEventListener('pointerleave',()=>stage.style.transform='');
  }
  $('#soundToggle').addEventListener('click', e => {
    const b=e.currentTarget; b.classList.toggle('is-on'); b.title=b.classList.contains('is-on')?'افکت‌های صوتی خاموش هستند':'افکت‌های صوتی غیرفعال';
    b.style.background=b.classList.contains('is-on')?'#ffffff18':'#ffffff08';
  });
})();