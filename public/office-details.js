(() => {
  'use strict';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const today=new Date();
  const slipDate=date=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(date).toUpperCase();
  const localISO=date=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  document.querySelectorAll('.visitor-date').forEach(el=>{el.textContent=slipDate(today);el.dateTime=localISO(today);});
  const band=[...document.querySelectorAll('main section.contact')].find(section=>section.querySelector('h2')?.innerText.replace(/\s+/g,' ').trim()==='Put your account data into a clearer review.');
  if(!band)return;
  const link=band.querySelector('a.contact-button');if(!link)return;
  const originalBackground=getComputedStyle(band).backgroundColor;
  const channels=originalBackground.match(/[\d.]+/g)?.slice(0,3).map(Number)||[223,228,212];
  const mix=amount=>'rgb('+channels.map((channel,index)=>Math.round([14,14,13][index]+(channel-[14,14,13][index])*amount)).join(',')+')';
  const glowTint=channels.map(channel=>Math.round(channel+(253-channel)*.45));
  band.style.setProperty('--band-light-tint',glowTint.join(','));
  band.classList.add('lamp-band');
  const glow=document.createElement('span');glow.className='band-light-glow';glow.setAttribute('aria-hidden','true');band.prepend(glow);
  let lit=false,lighting=false,lightTimer=0;const animations=[];
  function lightImmediately(){lit=true;lighting=false;clearTimeout(lightTimer);animations.forEach(animation=>animation.cancel());band.classList.remove('lamp-band-waiting','lamp-band-lighting');band.classList.add('lamp-band-lit');}
  async function lightBand(){
    if(lit||lighting)return;if(motion.matches){lightImmediately();return;}lighting=true;
    try{
      if(motion.matches){lightImmediately();return;}
      band.classList.add('lamp-band-lighting');
      const turnOn=band.animate([{backgroundColor:mix(0)},{backgroundColor:originalBackground}],{duration:900,easing:'cubic-bezier(.2,.7,.2,1)',fill:'forwards'});animations.push(turnOn);await turnOn.finished;
      lightImmediately();
    }catch{lightImmediately();}
  }
  if(motion.matches||!('IntersectionObserver'in window))lightImmediately();
  else{const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=.4)){observer.disconnect();lightTimer=setTimeout(lightBand,300);}},{threshold:.4});observer.observe(band);band.classList.add('lamp-band-waiting');}
  motion.addEventListener('change',()=>{if(motion.matches)lightImmediately();});

  const shell=document.createElement('div');shell.className='request-slip-shell';shell.id='account-review-slip';shell.hidden=true;
  const clip=document.createElement('div');clip.className='request-slip-clip';
  const form=document.createElement('form');form.className='request-slip';form.noValidate=true;form.setAttribute('aria-labelledby','request-slip-title');
  form.innerHTML='<div class="request-slip-heading"><span id="request-slip-title">ACCOUNT REVIEW REQUEST</span><time></time></div>'+[
    ['name','NAME','text','name',true],['email','WORK EMAIL','email','email',true],['company','COMPANY','text','organization',true],['platform','EMAIL PLATFORM (OPTIONAL)','text','off',false]
  ].map(([name,label,type,autocomplete,required])=>'<div class="request-slip-field"><label for="request-'+name+'">'+label+'</label><input id="request-'+name+'" name="'+name+'" type="'+type+'" autocomplete="'+autocomplete+'" maxlength="'+(name==='email'?254:160)+'" '+(required?'required':'')+' aria-describedby="request-'+name+'-error"><p class="request-field-error" id="request-'+name+'-error" hidden></p></div>').join('')+'<p class="request-privacy-note">We save your request and send its details to our office. Read our <a href="/privacy/">privacy policy</a>.</p><button type="submit" class="request-send">Send the request</button><p class="request-result" role="status"></p><div class="request-stamp" hidden aria-hidden="true"><strong>RECEIVED</strong><span></span></div>';
  const date=form.querySelector('time');date.textContent=slipDate(today);date.dateTime=localISO(today);clip.append(form);shell.append(clip);band.append(shell);
  const plus=link.querySelector('span[aria-hidden="true"]');if(plus)plus.classList.add('request-slip-toggle-mark');
  link.setAttribute('aria-expanded','false');link.setAttribute('aria-controls',shell.id);let closeTimer=0;
  function toggleSlip(){
    const open=link.getAttribute('aria-expanded')!=='true';clearTimeout(closeTimer);link.setAttribute('aria-expanded',String(open));link.classList.toggle('request-slip-open',open);
    if(open){shell.hidden=false;shell.getBoundingClientRect();shell.classList.add('request-slip-expanded');form.querySelector('input:not(:disabled)')?.focus({preventScroll:true});}
    else{shell.classList.remove('request-slip-expanded');if(motion.matches)shell.hidden=true;else closeTimer=setTimeout(()=>{shell.hidden=true},400);}
  }
  link.addEventListener('click',event=>{event.preventDefault();toggleSlip();});
  shell.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();if(link.getAttribute('aria-expanded')==='true')toggleSlip();link.focus({preventScroll:true});}});
  const fields=[...form.querySelectorAll('input')];
  function fieldError(field,message){field.setAttribute('aria-invalid',String(Boolean(message)));const error=form.querySelector('#'+field.id+'-error');error.textContent=message;error.hidden=!message;}
  fields.forEach(field=>field.addEventListener('input',()=>{if(field.getAttribute('aria-invalid')==='true')fieldError(field,'');}));
  const button=form.querySelector('.request-send'),result=form.querySelector('.request-result'),stamp=form.querySelector('.request-stamp');let submitting=false,received=false,submissionId=crypto.randomUUID(),lastPayload='';
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(submitting||received)return;
    let invalid=null;for(const field of fields){const value=field.value.trim();let error='';if(field.required&&!value)error=field.name==='email'?'Enter your work email.':'Enter your '+(field.name==='name'?'name':'company')+'.';else if(field.type==='email'&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))error='Enter a valid work email.';fieldError(field,error);if(error&&!invalid)invalid=field;}
    if(invalid){invalid.focus();return;}
    const values=Object.fromEntries(fields.map(field=>[field.name,field.value.trim()]));const fingerprint=JSON.stringify(values);if(lastPayload&&lastPayload!==fingerprint)submissionId=crypto.randomUUID();lastPayload=fingerprint;
    submitting=true;button.disabled=true;button.textContent='Sending…';result.textContent='';stamp.hidden=true;
    try{
      const response=await fetch('/api/review-requests',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({...values,submissionId})});
      let payload;try{payload=await response.json()}catch{throw new Error('Unconfirmed send');}
      if(!response.ok||payload.received!==true)throw new Error('Send failed');
      received=true;fields.forEach(field=>field.disabled=true);button.hidden=true;result.textContent='Request received. Expect a reply within one business day.';result.classList.add('request-received');stamp.querySelector('span').textContent=slipDate(new Date());stamp.hidden=false;stamp.classList.add('request-stamped');
    }catch{result.textContent='That did not send. Try again, or email us directly.';button.disabled=false;button.textContent='Send the request';}
    finally{submitting=false;}
  });
})();
