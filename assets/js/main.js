const WA='919840238910';
function trackEvent(eventName,params){
  window.dataLayer=window.dataLayer||[];
  const payload=Object.assign({event:eventName},params||{});
  window.dataLayer.push(payload);
  if(typeof window.gtag==='function'){window.gtag('event',eventName,params||{});}
}
function whatsapp(message,source){
  trackEvent('whatsapp_click',{link_source:source||'action'});
  const url='https://wa.me/'+WA+'?text='+encodeURIComponent(message);
  const w=window.open(url,'_blank','noopener,noreferrer');
  if(!w){window.location.href=url}
}
function toast(msg){const t=document.querySelector('#toast');if(!t)return;t.textContent=msg;t.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove('show'),5000)}
function setFieldError(input,msg){
  const wrap=input.closest('.field');
  if(!wrap)return;
  wrap.classList.toggle('has-error',Boolean(msg));
  input.setAttribute('aria-invalid',msg?'true':'false');
  let err=wrap.querySelector('.field-error');
  if(!err){err=document.createElement('span');err.className='field-error';err.setAttribute('aria-live','polite');wrap.appendChild(err);}
  err.textContent=msg||'';
}
document.addEventListener('DOMContentLoaded',()=>{
  const header=document.querySelector('.header');
  if(header){
    const onScroll=()=>header.classList.toggle('scrolled',window.scrollY>12);
    window.addEventListener('scroll',onScroll,{passive:true});
    onScroll();
  }
  const toggle=document.querySelector('#menuToggle'),nav=document.querySelector('#navlinks');
  toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'✕':'☰'});
  const revealEls=document.querySelectorAll('[data-reveal]');
  if(revealEls.length&&'IntersectionObserver'in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const io=new IntersectionObserver((entries)=>{entries.forEach(ent=>{if(ent.isIntersecting){ent.target.classList.add('revealed');io.unobserve(ent.target);}});},{threshold:0.08});
    revealEls.forEach(el=>io.observe(el));
  }else{
    revealEls.forEach(el=>el.classList.add('revealed'));
  }
  document.querySelectorAll('a[href^="tel:"]').forEach(a=>a.addEventListener('click',()=>{trackEvent('phone_click',{phone_number:a.getAttribute('href')});}));
  document.querySelectorAll('a[href*="wa.me"]').forEach(a=>a.addEventListener('click',()=>{trackEvent('whatsapp_click',{link_source:a.textContent.trim().slice(0,40)});}));
  document.querySelectorAll('a[href="#quote"]').forEach(a=>a.addEventListener('click',()=>{
    const txt=a.textContent.toLowerCase();
    if(txt.includes('catalogue')||txt.includes('catalog')){trackEvent('catalogue_request',{cta_text:a.textContent.trim()});}
  }));
  document.querySelectorAll('[data-filter-group]').forEach(group=>{
    const targetSel=group.dataset.filterGroup;
    const items=document.querySelectorAll(targetSel+' [data-cat]');
    group.querySelectorAll('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{
      group.querySelectorAll('[data-filter]').forEach(b=>b.classList.remove('active'));
      btn.classList.add('active');
      const val=btn.dataset.filter;
      items.forEach(item=>{
        if(val==='all'||item.dataset.cat.split(',').includes(val)){item.classList.remove('is-hidden');}
        else{item.classList.add('is-hidden');}
      });
    }));
  });
  document.querySelectorAll('[data-inquiry]').forEach(el=>el.addEventListener('click',()=>{
    const item=el.dataset.inquiry||'';
    const kind=el.dataset.kind||'Bulk price / sample';
    const lower=(item+' '+kind).toLowerCase();
    if(lower.includes('catalogue')||lower.includes('catalog')){
      trackEvent('catalogue_request',{item_name:item});
    }else if(lower.includes('demo')||lower.includes('pms')||lower.includes('channel')||lower.includes('booking')||lower.includes('rfid')||lower.includes('grms')||lower.includes('dnd')||lower.includes('aihms')||lower.includes('safe')||lower.includes('minibar')||lower.includes('hair')||lower.includes('television')||lower.includes('telephone')||lower.includes('energy')){
      trackEvent('technology_demo_request',{item_name:item});
    }else{
      trackEvent('amenities_quote_request',{item_name:item});
    }
    whatsapp('Hello SREE DEV HOSPITALITY,\n\nI would like to enquire about:\nProduct / Solution: '+item+'\nRequest: '+kind+'\n\nProperty Name:\nContact Name:\nNumber of Rooms:\nQuantity / Requirements:\n\nPlease share details and pricing.','inquiry_button');
    toast('Your WhatsApp inquiry is ready to send.');
  }));
  document.querySelectorAll('.lead-form').forEach(form=>{
    form.querySelectorAll('input,select,textarea').forEach(inp=>inp.addEventListener('input',()=>setFieldError(inp,'')));
    form.addEventListener('submit',e=>{
      e.preventDefault();
      let firstInvalid=null;
      form.querySelectorAll('[required]').forEach(inp=>{
        if(!inp.checkValidity()){
          setFieldError(inp,inp.validationMessage||'This field is required.');
          if(!firstInvalid)firstInvalid=inp;
        }else{setFieldError(inp,'');}
      });
      if(firstInvalid){firstInvalid.focus();return;}
      const data=new FormData(form);
      const name=String(data.get('name')||'').trim();
      const property=String(data.get('property')||'').trim();
      const email=String(data.get('email')||'').trim();
      const phoneInput=form.querySelector('[name=phone]');
      const phone=String(data.get('phone')||'').replace(/\s|-/g,'');
      if(!/^(?:\+?91)?[6-9]\d{9}$/.test(phone)){
        setFieldError(phoneInput,'Enter a valid 10-digit Indian mobile number.');
        toast('Please enter a valid 10-digit Indian mobile number.');
        phoneInput?.focus();
        return;
      }
      setFieldError(phoneInput,'');
      const category=String(data.get('category')||'');
      const rooms=String(data.get('rooms')||'');
      const location=String(data.get('location')||'').trim();
      const notes=String(data.get('notes')||'').trim();
      trackEvent('generate_lead',{form_type:'b2b_quote',requirement_category:category,room_count:rooms});
      const lines=['*SREE DEV HOSPITALITY — B2B Quote Request*','','Contact Person: '+name,'Property / Company: '+property];
      if(email)lines.push('Email: '+email);
      lines.push('Phone / WhatsApp: '+phone);
      if(category)lines.push('Product Interest: '+category);
      if(rooms)lines.push('Number of Rooms: '+rooms);
      if(location)lines.push('Location: '+location);
      lines.push('Message / Notes: '+(notes||'Not specified'),'','Please share your catalogue, pricing and next steps.');
      whatsapp(lines.join('\n'),'lead_form');
      toast('Inquiry prepared! Please press Send in WhatsApp to complete your request.');
    });
  });
});

document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('.consulting-form').forEach(form=>form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;const d=new FormData(form);const phone=String(d.get('phone')||'').replace(/[\s-]/g,'');if(!/^(?:\+?91)?[6-9]\d{9}$/.test(phone)){toast('Please enter a valid Indian mobile number.');form.querySelector('[name="phone"]').focus();return;}trackEvent('generate_lead',{form_type:'consulting',service_name:String(d.get('service')||'')});const message=['*SREE DEV HOSPITALITY — Consulting Inquiry*','','Contact: '+String(d.get('name')).trim(),'Business / Brand: '+String(d.get('business')).trim(),'Phone: '+phone,'Service: '+d.get('service'),'Requirements: '+(String(d.get('notes')||'').trim()||'Not specified'),'','Please share the process, documents and fees.'].join('\n');whatsapp(message,'consulting_form');toast('Inquiry prepared. Please press Send in WhatsApp to complete it.');}));});
