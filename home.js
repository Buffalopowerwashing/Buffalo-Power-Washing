
  // Before/after slider
  // Each before/after slide gets its own independent drag-to-compare slider
  document.querySelectorAll('.car-slide').forEach(slide => {
    const input = slide.querySelector('.slide-range');
    const afterLayer = slide.querySelector('.slide-after');
    const divider = slide.querySelector('.divider-line');
    function update(){
      const v = input.value;
      afterLayer.style.clipPath = `inset(0 ${100 - v}% 0 0)`;
      divider.style.left = v + '%';
    }
    input.addEventListener('input', update);
    update();
  });

  // Carousel: rotates between the 3 before/after photo sets
  const carSlides = Array.from(document.querySelectorAll('.car-slide'));
  const carDotsWrap = document.getElementById('carDots');
  carSlides.forEach((s, i) => {
    const dot = document.createElement('button');
    dot.className = 'car-dot';
    dot.setAttribute('aria-label', 'Show photo set ' + (i + 1));
    dot.addEventListener('click', () => { carActive = i; renderCar(); });
    carDotsWrap.appendChild(dot);
  });
  const carDots = Array.from(carDotsWrap.querySelectorAll('.car-dot'));
  const carCaption = document.getElementById('carCaption');
  let carActive = 0;
  function renderCar(){
    carSlides.forEach((slide, i) => {
      slide.querySelector('input').tabIndex=i===carActive?0:-1;slide.classList.remove('is-center', 'is-left', 'is-right');
      const diff = (i - carActive + carSlides.length) % carSlides.length;
      if (diff === 0) slide.classList.add('is-center');
      else if (diff === 1) slide.classList.add('is-right');
      else slide.classList.add('is-left');
    });
    carDots.forEach((d, i) => d.classList.toggle('is-active', i === carActive));
    carCaption.textContent = carSlides[carActive].dataset.caption;
  }
  document.getElementById('carPrev').addEventListener('click', () => {
    carActive = (carActive - 1 + carSlides.length) % carSlides.length;
    renderCar();
  });
  document.getElementById('carNext').addEventListener('click', () => {
    carActive = (carActive + 1) % carSlides.length;
    renderCar();
  });
  carSlides.forEach((slide, i) => {
    slide.addEventListener('click', () => {
      if (!slide.classList.contains('is-center')) { carActive = i; renderCar(); }
    });
  });
  renderCar();

// Gallery lightbox
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  let lightboxIndex = 0;

  function openLightbox(i) {
    lightboxIndex = i;
    updateLightbox();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';document.getElementById('lightboxClose').focus();
  }
  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';galleryItems[lightboxIndex].focus();
  }
  function updateLightbox() {
    const item = galleryItems[lightboxIndex];
    const img = item.querySelector('img');
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxCaption.textContent = img.alt;
  }
  function showPrev() {
    lightboxIndex = (lightboxIndex - 1 + galleryItems.length) % galleryItems.length;
    updateLightbox();
  }
  function showNext() {
    lightboxIndex = (lightboxIndex + 1) % galleryItems.length;
    updateLightbox();
  }

  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
  });
  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxPrev').addEventListener('click', showPrev);
  document.getElementById('lightboxNext').addEventListener('click', showNext);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
  });






  // Page view toggle: swap between home and gallery "pages" within this single file
  const homeView = document.getElementById('homeView');
  const galleryView = document.getElementById('galleryView');

  function showGallery() {
    homeView.style.display = 'none';
    galleryView.style.display = 'block';
    if (location.hash !== '#gallery') history.pushState(null, '', '#gallery');
    window.scrollTo(0, 0);
  }
  function showHome() {
    galleryView.style.display = 'none';
    homeView.style.display = 'block';
    if (location.hash) history.pushState(null, '', location.pathname);
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('.js-open-gallery').forEach(link => {
    link.addEventListener('click', (e) => { e.preventDefault(); showGallery(); });
  });
  document.querySelectorAll('.js-open-home').forEach(link => {
    link.addEventListener('click', (e) => { e.preventDefault(); showHome(); });
  });
  window.addEventListener('popstate', () => {
    // Only actually switch (and reset scroll) if the view genuinely doesn't match the
    // current hash yet — popstate can fire from things like accidental mobile edge-swipe
    // gestures, and we don't want those to force a scroll-to-top when nothing needs to change.
    const onGallery = galleryView.style.display !== 'none';
    if (location.hash === '#gallery') {
      if (!onGallery) showGallery();
    } else {
      if (onGallery) showHome();
    }
  });
  if (location.hash === '#gallery') showGallery();

  // Any link pointing to a section that lives on the home view (e.g. from the
  // header/footer nav while viewing the gallery) needs to switch back to the
  // home view first, THEN scroll to the right spot — not just jump to the top.
  const homeSectionIds = ['#why', '#about', '#trashcans', '#powerwash', '#pricing', '#reviews', '#contact'];
  document.querySelectorAll('a').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || !homeSectionIds.includes(href)) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(href);
      if (!target) return;
      const wasOnGallery = galleryView.style.display !== 'none';
      if (wasOnGallery) {
        galleryView.style.display = 'none';
        homeView.style.display = 'block';
        if (location.hash) history.pushState(null, '', location.pathname);
      }
      // Give the browser a frame to finish showing the home view before measuring scroll position
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: wasOnGallery || matchMedia("(prefers-reduced-motion:reduce)").matches ? 'auto' : 'smooth', block: 'start' });
      });
    });
  });


  // Mobile menu toggle
  // Power washing calculator
  let RATE = 0.21;
  const matInputs = document.querySelectorAll('.mat-input');
  const sqftInput = document.getElementById('sqftInput');
  const sqftRange = document.getElementById('sqftRange');
  const calcTotal = document.getElementById('calcTotal');
  const calcBreakdown = document.getElementById('calcBreakdown');
  const calcBase = document.getElementById('calcBase');
  const calcAddons = document.getElementById('calcAddons');
  const condInputs = document.querySelectorAll('.cond-input');
  function formatUSD(n){
    return '$' + n.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
  }
  function updateCalc(source){
    let val = parseFloat(source.value) || 0;
    val = Math.max(0, val);
    sqftInput.value = val;
    sqftRange.value = Math.min(Math.max(val, sqftRange.min), sqftRange.max);

    let perSqftSum = 0, flatSum = 0;
    condInputs.forEach(inp => {
      if (inp.checked) {
        const v = parseFloat(inp.dataset.value);
        if (inp.dataset.type === 'perSqft') perSqftSum += v;
        else flatSum += v;
      }
    });

    const checkedMat = document.querySelector('.mat-input:checked');
    RATE = checkedMat ? parseFloat(checkedMat.dataset.rate) : 0.21;
    const base = val * RATE;
    const addonsTotal = (perSqftSum * val) + flatSum;
    const total = base + addonsTotal;

    calcTotal.textContent = formatUSD(total);

    if (addonsTotal > 0 || RATE !== 0.21) {
      calcBreakdown.style.display = 'block';
      calcBase.textContent = formatUSD(base);
      calcAddons.textContent = '+' + formatUSD(addonsTotal);
    } else {
      calcBreakdown.style.display = 'none';
    }
  }
  sqftInput.addEventListener('input', () => updateCalc(sqftInput));
  sqftRange.addEventListener('input', () => updateCalc(sqftRange));
  condInputs.forEach(inp => inp.addEventListener('change', () => updateCalc(sqftInput)));
  matInputs.forEach(inp => inp.addEventListener('change', () => updateCalc(sqftInput)));
  updateCalc(sqftInput);

  // Booking form: plain, guaranteed-to-work submission straight to FormSubmit.
  // (An earlier version tried a fancy no-reload AJAX submission first, but that relies
  // on fetch(), which browsers can silently hang or block when a page is opened as a
  // local file instead of a real hosted site. A normal form submission isn't subject
  // to that restriction, so this is the reliable version.)
  const bookingForm = document.getElementById('bookingForm');
  function chooseService(pick){
    const option=bookingForm.querySelector('[data-option="'+pick+'"]');
    if(option) option.selected=true;
  }
  document.querySelectorAll('[data-pick]').forEach(a=>a.addEventListener('click',()=>chooseService(a.dataset.pick)));
  document.getElementById('estimateQuote').addEventListener('click',()=>{
    if(document.querySelector('.mat-input:checked').value==='stucco')chooseService('house');
    else bookingForm.querySelector('#service').selectedIndex=0;
  });
  const requested = new URLSearchParams(location.search).get('service');
  if(requested==='house'||requested==='bin')chooseService(requested);
  bookingForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (bookingForm.querySelector('[name="_honey"]').value) return;
    const btn = document.getElementById('bookingSubmitBtn');
    const status = document.getElementById('formStatus');
    btn.disabled = true; btn.textContent = 'Sending…';
    status.className = 'form-status'; status.textContent = '';
    trackWash('estimate_request');const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    fetch('https://formsubmit.co/ajax/buffalopowerwashatx@gmail.com', {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new FormData(bookingForm),
      signal: ctrl.signal
    }).then(r => r.json()).then(d => {
      clearTimeout(timer);
      if (d && (d.success === true || d.success === 'true')) {
        status.className = 'form-status ok';
        status.textContent = "Thanks! Your request was sent. We'll follow up within 2 days — call or text (512) 893-4382 if it's urgent.";
        trackWash('booking_success');bookingForm.reset();
        btn.textContent = 'Request sent ✓';
        setTimeout(() => { btn.disabled = false; btn.textContent = 'Request a Free Quote'; }, 6000);
      } else { throw new Error((d && d.message) || 'not accepted'); }
    }).catch(() => {
      clearTimeout(timer);
      status.className = 'form-status err';
      status.innerHTML = 'We couldn\'t confirm that went through. Please call or text <a href="tel:+15128934382" style="color:inherit;text-decoration:underline">(512) 893-4382</a> or email <a href="mailto:buffalopowerwashatx@gmail.com" style="color:inherit;text-decoration:underline">buffalopowerwashatx@gmail.com</a>.';
      btn.disabled = false; btn.textContent = 'Try again';
    });
  });
