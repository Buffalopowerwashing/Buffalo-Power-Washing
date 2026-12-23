const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  navToggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    navToggle.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      navToggle.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });

  const menus=[...document.querySelectorAll('header details')];
navToggle.addEventListener('click',()=>menus.forEach(m=>m.open=false));
document.addEventListener('focusin',e=>menus.forEach(m=>{if(!m.contains(e.target))m.open=false}));
function dismiss(){
 menus.forEach(m=>m.open=false);
 const b=document.querySelector('#navToggle');
 if(b.getAttribute('aria-expanded')==='true') b.click();
}
document.addEventListener('click',e=>{if(!e.target.closest('header')||e.target.closest('a'))dismiss()});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape') dismiss();
 if(e.key==='Tab' && document.querySelector('#lightbox.is-open')){
 const buttons=document.querySelectorAll('#lightbox button');
 if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons[buttons.length-1].focus()}
 else if(!e.shiftKey&&document.activeElement===buttons[buttons.length-1]){e.preventDefault();buttons[0].focus()}
 }
});
window.trackWash=()=>{};
const id=document.body.dataset.ga;
if(/^G-[A-Z0-9]+$/.test(id)){
 const domains=['chatgpt.com','claude.ai','gemini.google.com','perplexity.ai','copilot.microsoft.com','google.com','bing.com'];
 const host=document.referrer?new URL(document.referrer).hostname:'';
 let channel=domains.find(d=>host===d||host.endsWith('.'+d));
 if(new URLSearchParams(location.search).get('utm_campaign')==='gbp')channel='google_business_profile';
 try{if(channel)sessionStorage.setItem('washSource',channel);else channel=sessionStorage.getItem('washSource')}catch{}
 window.dataLayer=window.dataLayer||[];
 function tag(){dataLayer.push(arguments)}
 const script=document.createElement('script');script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script);
 tag('js',new Date());
 tag('config',id,{page_location:location.origin+location.pathname,page_referrer:channel&&domains.includes(channel)?'https://'+channel+'/':'',allow_google_signals:false,allow_ad_personalization_signals:false});
 window.trackWash=event=>tag('event',event,{source_group:channel||'other',page_path:location.pathname});
 if(document.body.hasAttribute('data-service'))trackWash('service_view');
 document.addEventListener('click',e=>{
 const h=e.target.closest('a')?.getAttribute('href')||'';
 if(h.startsWith('tel:'))trackWash('call_click');
 if(h.startsWith('sms:'))trackWash('text_click');
 if(h.startsWith('mailto:'))trackWash('email_click');
 if(h.endsWith('#contact'))trackWash('quote_intent');
 });
 document.querySelector('.calc-right')?.addEventListener('input',()=>trackWash('calculator_use'),{once:true});
}
