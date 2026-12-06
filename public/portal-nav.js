(()=>{
 const link=document.querySelector('#site-nav a[href="/signin/"]');if(!link)return;
 let officeEntry;
 function updateFiles(value){
  if(!officeEntry)return;
  officeEntry.querySelector('.office-file-notifications')?.remove();
  const count=Math.max(0,Number(value)||0);if(!count)return;
  const files=document.createElement('a');files.href='/account/?notifications=1';files.className='office-file-notifications';
  files.setAttribute('aria-label',count+' unread notifications. Open your files.');
  if(document.getElementById('portal-notifications')){files.setAttribute('aria-controls','portal-notifications');files.setAttribute('aria-expanded',String(!document.getElementById('portal-notifications').hidden));files.addEventListener('click',e=>{e.preventDefault();window.dispatchEvent(new CustomEvent('office-notifications-open'));});}
  files.innerHTML='<span class="folder-sheet sheet-back" aria-hidden="true"></span><span class="folder-sheet sheet-middle" aria-hidden="true"></span><span class="folder-sheet sheet-top" aria-hidden="true"><span class="folder-paper-lines"></span></span>';
  const number=document.createElement('span');number.className='office-file-count';number.textContent=count>99?'99+':String(count);files.append(number);officeEntry.append(files);
 }
 window.addEventListener('office-notification-count',e=>updateFiles(e.detail));
 Promise.resolve(window.officeAuthReady).then(()=>fetch('/api/portal/me',{credentials:'same-origin'})).then(r=>r.ok?r.json():null).then(me=>{
  if(!me)return;if(document.body.classList.contains('portal-page')){link.textContent=me.profile?.first_name?.trim()||'Your profile';link.href='/account/?tab=settings';return;}link.textContent='Hi, '+(me.profile?.first_name?.trim()||me.email);link.href='/account/';link.classList.add('signed-in-nav');
  if(me.profile?.avatar_key){const img=document.createElement('img');img.src='/api/portal/avatar';img.alt='';img.width=26;img.height=26;link.prepend(img);}
  const signup=document.querySelector('#site-nav .nav-account');if(signup){signup.href='/account/';signup.textContent='Your client office';signup.setAttribute('aria-label','Open your client office');officeEntry=document.createElement('span');officeEntry.className='office-nav-entry';signup.before(officeEntry);officeEntry.append(signup);updateFiles(window.officeNotificationCount??me.notifications.filter(n=>!n.read_at).length);}
 }).catch(()=>{});
})();
