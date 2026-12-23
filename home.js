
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


;(()=>{
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const form=$('#bookingForm'), next=$('#bookingSubmitBtn'), stages=all('.stage'), err=$('#qerror'), preview=!form.dataset.formId||location.protocol==='file:'
const titles=['Services','Contact Information']
const names=['Driveway','Sidewalk','Patio','House Exterior','Deck','Fence','Trash Cans','Other']
const art=[
['M5 24V13L24 4L43 13V24H5ZM12 24V14H36V24M12 19H36M14 24L5 44H43L34 24','M24 29V33M24 38V41'],
['M17 7H31L44 43H4ZM14 16H34M11 27H37','M7 14V9M7 14L4 11M40 23V18M40 23L44 20'],
['M4 18Q24 -6 44 18ZM24 18V40M11 29H37M15 29V42M33 29V42M5 25L7 35H13M7 35V42M43 25L41 35H35M41 35V42','M14 18Q18 8 24 6Q30 8 34 18M24 4V6'],
['M3 23L24 5L45 23M9 19V42H39V19M18 42V28H30V42M32 12V7H38V17','M21 18H27V24H21Z'],
['M4 9H44V14H4ZM6 14V30M42 14V30M13 14V30M20 14V30M28 14V30M35 14V30M4 30H44V35H4ZM8 35V42M40 35V42','M16 35V40H32V35M13 44H35'],
['M6 42V13L11 7L16 13V42ZM19 42V13L24 7L29 13V42ZM32 42V13L37 7L42 13V42Z','M2 19H6M16 19H19M29 19H32M42 19H46M2 32H6M16 32H19M29 32H32M42 32H46'],
['M9 14H39L36 41H12ZM6 9H42V14H6ZM18 9V5H30V9M16 41V44M32 41V44','M17 21L18 34M24 21V34M31 21L30 34'],
['M24 5A19 19 0 1 1 23.99 5Z','M24 15V33M15 24H33']]
const aliases=['driveway','concrete','house','soft','patio','sidewalk','wood','limestone','bin','commercial']
const picks={driveway:[0],sidewalk:[1],patio:[2],house:[3],bin:[6],soft:[7,'Soft washing'],concrete:[7,'Concrete cleaning'],limestone:[7,'Limestone cleaning'],commercial:[7,'Commercial pressure washing'],wood:[7,'Deck or fence cleaning'],power:[7,'Power washing']}
const events=new Set()
function track(e,once=true){if(!once||!events.has(e)){events.add(e);window.trackWash?.(e)}}
const cards=$('#serviceCards')
cards.innerHTML=names.map((n,i)=>'<label class="tile"><input type="checkbox" value="'+i+'"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+art[i][0]+'"/><path class="accent" d="'+art[i][1]+'"/></svg>'+n+'</label>').join('')
let selected=()=>all('.tile input:checked').map(t=>+t.value), list=()=>selected().map(i=>names[i]).join(', ')
let step=0,estimate=null,pending=false,finished=false,blocked='',source=''
const other=$('#otherWork'),stain=$('#stain')
function select(i,description){all('.tile input')[i].checked=true;if(description&&!other.value)other.value=description}
function sync(){
 const ids=selected()
 if(estimate&&!ids.includes(estimate.id))estimate=null
 if(!ids.includes(7)){names[7]='Other';all('.tile')[7].lastChild.textContent='Other'}
 $('#estimateCard').hidden=!estimate
 $('#estimateCard span').textContent=estimate?.text||''
 $('#selectedCount').textContent=step===0&&ids.length?ids.length+' selected':''
 $('#summary').textContent=list()+(stain.checked?' · '+$('#upgrade strong').textContent.replace('Add ',''):'')
 $('#otherField').hidden=!ids.includes(7)
 other.required=ids.includes(7)
 $('#upgrade').hidden=!ids.some(i=>i!==6)
 if($('#upgrade').hidden)stain.checked=false
}
function show(n,focus=true){
 step=n;sync();err.textContent=''
 stages.forEach((el,i)=>el.hidden=i!==n)
 $('#stepLabel').textContent='Step '+(n+1)+' of 2 — '+titles[n]
 all('.qbar i').forEach((e,i)=>e.classList.toggle('done',i<=n))
 $('#prev').hidden=n===0;$('.qfine').hidden=n!==1
 next.textContent=n===1?'Get My Free Quote →':'Continue →'
 next.disabled=false
 if(n===1)track('quote_step_2_view')
 if(focus){stages[n].querySelector('h3').focus({preventScroll:true});$('.qbox').scrollIntoView({block:'start',behavior:'instant'})}
}
function choose(k){if(pending||finished||!Object.hasOwn(picks,k))return;if(k==='wood'){select(4);select(5)}
 else{select(...picks[k]);if(picks[k][1]){names[7]=picks[k][1];all('.tile')[7].lastChild.textContent=names[7]}}
 show(0,false)}
const query=new URLSearchParams(location.search).get('service')
if(aliases.includes(query)){source=query;choose(query)}
all('[data-pick]').forEach(a=>a.addEventListener('click',()=>choose(a.dataset.pick)))
$('#prev').onclick=()=>show(step-1)
$('#editServices').onclick=()=>show(0)
form.addEventListener('input',e=>{
 track('quote_form_start');err.textContent=''
 if(e.target.nextElementSibling?.matches('small')){e.target.nextElementSibling.textContent='';e.target.removeAttribute('aria-invalid')}
 sync()
 if(e.target===all('.tile input')[7]&&e.target.checked)other.focus()
})
const calcPick=document.createElement('select')
calcPick.id='calcService'
document.querySelector('.calc-right').insertAdjacentHTML('afterbegin','<label for="calcService">Project type</label>')
$('.calc-right label').after(calcPick)
calcPick.innerHTML='<option value="">Choose a service</option>'+[0,1,2,3,4,5,7].map(i=>'<option value="'+i+'">'+names[i]+'</option>').join('')
const material=()=>$('.mat-input:checked').closest('label').querySelector('.mat-name').textContent
$('#clearCalc').onclick=()=>{estimate=null;sync()}
$('#editCalc').onclick=()=>{$('#powerwash').open=true}
$('#estimateQuote').addEventListener('click',e=>{
 e.preventDefault()
 if(pending||finished)return
 track('calculator_to_quote');track('quote_form_start')
 if(!Number.isFinite(+sqftInput.value)||+sqftInput.value<=0){estimate=null;show(0);return}
 const id=calcPick.value!==''?+calcPick.value:$('.mat-input:checked').value==='stucco'?3:7
 const mat=material()
 if(estimate && estimate.id!==id && estimate.auto)all('.tile input')[estimate.id].checked=false
 const auto=estimate?.id===id?estimate.auto:!selected().includes(id)
 if(id===7&&(!other.value||other.value===estimate?.desc))other.value=mat+' cleaning'
 select(id)
 const cond=all('.cond-input:checked').map(a=>a.parentElement.textContent.trim())
 estimate={id,auto,material:mat,desc:mat+' cleaning',text:'Preliminary estimate · '+names[id]+' · '+mat+' · '+sqftInput.value+' sq ft · '+calcTotal.textContent+(cond.length?' · '+cond.join(', '):'')}
 
 const direct=selected().length===1&&+sqftInput.value>0&&(calcPick.value!==''||id===3)
 if(direct)track('quote_step_1_complete')
 show(direct?1:0)
})
function clean(x){return x.value.trim().replace(/[\u0000-\u001f]+/g,' ')}
function phoneOK(s){return /^(?:\+?1[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]?\d{3}[ .-]?\d{4}$/.test(s)}
function validate(){
 let bad=null
 for(const [el,msg] of [[$('#name'),'Enter your name.'],[$('#phone'),'Enter a 10-digit US phone number.'],[$('#address'),'Enter your property address.'],[$('#email'),'Enter a valid email or leave it blank.']]){
 const ok=el.id==='phone'?phoneOK(clean(el)):el.id==='email'?el.validity.valid:!!clean(el)
 el.nextElementSibling.textContent=ok?'':msg
 el.setAttribute('aria-invalid',String(!ok))
 if(!ok){bad=bad||el}
 }
 bad?.focus();return !bad
}
function lead(){
 const address=clean($('#address')),email=clean($('#email'))
 const data={subject:'New appointment request — Buffalo Power Wash ATX',from_name:'Buffalo Power Wash ATX website',name:clean($('#name')),Phone:clean($('#phone')),...(email?{email}:{}),'Service address':address,'ZIP code':address.match(/\b\d{5}(?:-\d{4})?\s*$/)?.[0]||'Not provided',Service:list()}
 if(selected().includes(7))data.message=clean(other)
 data['Oil and rust treatment']=stain.checked?$('#upgrade strong').textContent:'Not requested'
 if(estimate)data.Estimate=estimate.text

 data.Source=source||'Homepage'
 return data
}
function finish(){
 form.hidden=true
 $('#requested').textContent=list()
 $('#qsuccess').hidden=false
 $('#qsuccess h3').focus({preventScroll:true})
 $('.qbox').scrollIntoView({block:'start',behavior:'instant'})
 if(!preview){finished=true;track('quote_submit_success');track('booking_success')}
}
if(preview){
 $('.qbox').insertAdjacentHTML('beforeend','<div class="previewMark">Local preview · No request or email will be sent.</div>')
 $('#qsuccess').insertAdjacentHTML('afterbegin','<p class="previewMark">Confirmation preview only · Nothing was sent.</p>')
 $('#qsuccess .btn').onclick=e=>{e.preventDefault();$('#qsuccess').hidden=true;form.hidden=false;show(0,false);window.scrollTo(0,0)}
}
const uncertain='We couldn’t confirm delivery. Your request may have reached us. Please call or text (512) 893-4382 before trying again.'
form.onsubmit=async e=>{
 e.preventDefault()
 if(pending||finished||form.elements.botcheck.checked)return
 track('quote_form_start')
 sync()
 if(!selected().length){err.textContent='Choose at least one service to continue.';err.focus();return}
 if(selected().includes(7)&&!clean(other)){
  if(step!==0)show(0)
  err.textContent='Please describe the work you need.';other.focus();return
 }
 if(step===0){track('quote_step_1_complete');show(1);return}
 if(!validate())return
 if(preview){finish();return}
 const data=lead(), fingerprint=JSON.stringify(data)
 if(blocked===fingerprint){err.textContent=uncertain;return}
 pending=true;err.textContent='';next.textContent='Sending…'
 const inputs=all('#bookingForm input,#bookingForm textarea,#bookingForm button,#bookingForm select')
 inputs.forEach(el=>el.disabled=true)
 const c=new AbortController(), limit=setTimeout(()=>c.abort(),25000),slow=setTimeout(()=>err.textContent='Waiting for confirmation. Please keep this page open.',5000)
 let state='unknown'
 try{
  const r=await fetch('https://api.web3forms.com/submit',{method:'POST',body:new URLSearchParams({access_key:form.dataset.formId,...data,Submitted:new Date().toISOString()}),headers:{Accept:'application/json'},signal:c.signal,redirect:'error'})
  const answer=await r.json()
  if(r.ok&&answer.success===true)state='accepted'
  else if(r.status<500&&answer.success===false)state='declined'
 }catch{}finally{clearTimeout(limit);clearTimeout(slow);pending=false}
 if(state==='accepted'){finish();return}
 inputs.forEach(el=>el.disabled=false)
 next.textContent='Get My Free Quote →'
 if(state==='unknown')blocked=fingerprint
 err.textContent=state==='unknown'?uncertain:'Your request was declined. Check the details or call us at (512) 893-4382.'
 err.focus();track('quote_submit_error',false)
}
show(0,false)
new IntersectionObserver(([e],obs)=>{if(e.isIntersecting){track('quote_form_view');obs.disconnect()}}).observe(form)
})()
