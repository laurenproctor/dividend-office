(()=>{
 'use strict';
 const toggle=document.getElementById('sidebar-toggle');
 const sidebar=document.getElementById('portal-sidebar');
 const updates=document.getElementById('dashboard-notifications');
 if(!toggle||!sidebar||!updates)return;
 const lamp=document.getElementById('lamp-toggle');
 const profile=document.getElementById('dashboard-profile');
 if(lamp&&profile)profile.before(lamp);
 const setSidebar=collapsed=>{
  document.body.classList.toggle('dashboard-sidebar-hidden',collapsed);
  toggle.setAttribute('aria-expanded',String(!collapsed));
  toggle.textContent=collapsed?'Show sidebar':'Hide sidebar';
 };
 try{setSidebar(sessionStorage.getItem('office-sidebar-hidden')==='1');}catch{}
 toggle.addEventListener('click',()=>{
  const collapsed=!document.body.classList.contains('dashboard-sidebar-hidden');
  setSidebar(collapsed);
  try{sessionStorage.setItem('office-sidebar-hidden',collapsed?'1':'0');}catch{}
 });
 updates.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('office-notifications-open')));
 const count=value=>{
  const n=Math.max(0,Number(value)||0);
  document.getElementById('dashboard-notification-count').textContent=n>99?'99+':String(n);
  updates.setAttribute('aria-label',n+' unread updates');
 };
 count(window.officeNotificationCount);
 window.addEventListener('office-notification-count',e=>count(e.detail));
 const tray=document.getElementById('portal-notifications');
 new MutationObserver(()=>updates.setAttribute('aria-expanded',String(!tray.hidden))).observe(tray,{attributes:true,attributeFilter:['hidden']});
})();
