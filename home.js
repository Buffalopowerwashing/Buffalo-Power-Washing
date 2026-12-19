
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
  const oldTargets={'#faq':'/resources/#faq','#about':'/about/','#why':'/resources/concrete-cleaning-comparison/'};
  function restoreSection(){
    if(Object.hasOwn(oldTargets,location.hash))location.replace(oldTargets[location.hash]);
    if(location.hash==='#powerwash')document.getElementById('powerwash').open=true;
  }
  restoreSection();
  window.addEventListener('hashchange',restoreSection);
  const homeSectionIds = ['#housewash','#why', '#about', '#trashcans', '#powerwash', '#pricing', '#reviews', '#contact'];
  document.querySelectorAll('a').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || !homeSectionIds.includes(href)) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(href);
      if (!target) return;
      if(href==='#powerwash')target.open=true;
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
  const sendButton=document.getElementById('bookingSubmitBtn');
  const formStatus=document.getElementById('formStatus');
  let pending=false;
  let uncertainPayload=null;
  function showStatus(kind,text){
    formStatus.className='form-status '+kind;
    formStatus.textContent=text;
  }
  function payload(){
    return new URLSearchParams(new FormData(bookingForm)).toString();
  }
  function updateButton(){
    if(pending)return;
    const unchanged=uncertainPayload!==null && payload()===uncertainPayload;
    sendButton.disabled=unchanged;
    sendButton.textContent=unchanged?'Awaiting confirmation':'Request a Free Quote';
  }
  bookingForm.addEventListener('input',updateButton);
  bookingForm.addEventListener('change',updateButton);
  bookingForm.addEventListener('submit',async event=>{
    event.preventDefault();
    const submitted=payload();
    if(pending || submitted===uncertainPayload || sendButton.disabled)return;
    pending=true;
    sendButton.disabled=true;
    sendButton.textContent='Sending…';
    formStatus.className='form-status';
    formStatus.textContent='';
    const controller=new AbortController();
    const slow=setTimeout(()=>{
      showStatus('waiting','Still waiting for confirmation. Please leave this page open and submit only once.');
    },5000);
    const timer=setTimeout(()=>controller.abort(),25000);
    let result='unknown';
    try{
      const response=await fetch(bookingForm.action,{
        method:'POST',headers:{Accept:'application/json'},
        body:new URLSearchParams(submitted),redirect:'error',signal:controller.signal
      });
      const data=await response.json();
      const success=data?.success;
      if(response.ok && success===true)result='accepted';
      else if(response.status<500 && success===false)result='rejected';
    }catch{
      // The service may have delivered mail even if its reply never reached us.
    }finally{
      clearTimeout(slow);
      clearTimeout(timer);
      pending=false;
    }
    if(result==='accepted'){
      uncertainPayload=null;
      if(payload()===submitted)bookingForm.reset();
      sendButton.textContent='Request sent ✓';
      showStatus('ok','Quote request received. We’ll follow up in 1–2 business days.');
      setTimeout(updateButton,6000);
    }else if(result==='rejected'){
      sendButton.disabled=false;
      sendButton.textContent='Try again';
      showStatus('err','Your request was declined. Please check your details or reach us directly below.');
    }else{
      uncertainPayload=submitted;
      updateButton();
      showStatus('waiting','Your request may already have reached us. Please don’t send it again. To confirm, call or text (512) 893-4382.');
    }
    formStatus.focus({preventScroll:true});
    formStatus.scrollIntoView({block:'nearest'});
    if(result==='accepted'){
      try{window.trackWash?.('booking_success');}
      finally{window.location.assign('/thank-you.html');}
    }
  });
  bookingForm.addEventListener('submit',()=>window.trackWash?.('estimate_request'));
  updateButton();
