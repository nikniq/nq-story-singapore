(() => {
  const slider = document.querySelector('.slider');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const prev = document.getElementById('prev');
  const next = document.getElementById('next');
  const progressBar = document.getElementById('progressBar');
  const restart = document.getElementById('restart');
  const togglePhotos = document.getElementById('togglePhotos');
  let index = 0;

  function update() {
    const pct = (index / (slides.length - 1)) * 100;
    slider.style.transform = `translateX(${-index * 100}%)`;
    progressBar.style.width = pct + '%';
  }

  // Photo mode: switch images to user-provided photos in `images/photos/` if available.
  const PHOTO_KEY = 'storybook.photoMode';
  function setImageToPhoto(img){
    const photo = img.dataset.photo;
    if(!photo) return;
    if(img.src === photo) return;
    img.dataset.svg = img.dataset.svg || img.src;
    img.src = photo;
    img.onerror = ()=>{ img.src = img.dataset.svg || img.src; img.onerror = null; };
  }
  function setImageToSvg(img){
    const svg = img.dataset.svg;
    if(!svg) return;
    img.src = svg;
  }
  function applyPhotoMode(enabled){
    slides.forEach(s => {
      const img = s.querySelector('.slide-image');
      if(!img) return;
      if(enabled) setImageToPhoto(img); else setImageToSvg(img);
    });
    if(togglePhotos) togglePhotos.setAttribute('aria-pressed', enabled ? 'true' : 'false');
  }

  // Initialize photo mode from localStorage
  const saved = localStorage.getItem(PHOTO_KEY) === '1';
  if(togglePhotos) {
    togglePhotos.addEventListener('click', ()=>{
      const enabled = localStorage.getItem(PHOTO_KEY) !== '1';
      localStorage.setItem(PHOTO_KEY, enabled ? '1' : '0');
      applyPhotoMode(enabled);
    });
    // set initial state
    applyPhotoMode(saved);
  }

  function clamp(i){ return Math.max(0, Math.min(slides.length-1, i)); }

  prev.addEventListener('click', ()=>{ index = clamp(index - 1); update(); });
  next.addEventListener('click', ()=>{ index = clamp(index + 1); update(); });
  restart && restart.addEventListener('click', ()=>{ index = 0; update(); });

  // Tap to advance on mobile
  slides.forEach((s,i)=> s.addEventListener('click', ()=>{ if(i === index) { index = clamp(index + 1); update(); } }));

  // Keyboard support
  window.addEventListener('keydown', (e)=>{
    if(e.key === 'ArrowRight' || e.key === 'PageDown') { index = clamp(index + 1); update(); }
    if(e.key === 'ArrowLeft' || e.key === 'PageUp') { index = clamp(index - 1); update(); }
  });

  // Simple swipe handling
  let startX = 0, deltaX = 0, isDown = false;
  slider.addEventListener('pointerdown', (e)=>{ isDown = true; startX = e.clientX; slider.setPointerCapture(e.pointerId); });
  slider.addEventListener('pointermove', (e)=>{
    if(!isDown) return; deltaX = e.clientX - startX; slider.style.transition = 'none'; slider.style.transform = `translateX(${ -index*100 + (deltaX / window.innerWidth)*100 }%)`;
  });
  ['pointerup','pointercancel','pointerleave'].forEach(ev => {
    slider.addEventListener(ev, (e)=>{
      if(!isDown) return; isDown = false; slider.style.transition = '';
      if(Math.abs(deltaX) > 60){ index = clamp(index + (deltaX < 0 ? 1 : -1)); }
      deltaX = 0; update();
    });
  });

  // Initial layout
  update();
  // Ensure slider is full height on orientation change
  window.addEventListener('orientationchange', ()=> setTimeout(update, 200));
})();
