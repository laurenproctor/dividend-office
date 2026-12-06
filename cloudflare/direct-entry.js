// Direct hosting has no trusted identity headers from the Sites dispatcher.
export default {
 async fetch(incoming,env){
  const headers=new Headers(incoming.headers);
  for(const key of [...headers.keys()])if(key.startsWith('oai-')||key.startsWith('x-office-'))headers.delete(key);
  let request=new Request(incoming,{headers});
  const url=new URL(request.url);
  const auth=await emailAuthRequest(request,env);if(auth)return auth;
  request=await withEmailIdentity(request,env);
  if(['/signin-with-chatgpt','/signout-with-chatgpt','/callback'].includes(url.pathname))return Response.redirect(url.origin+'/signin/',302);
  // The original notification tool remains on Sites until its queue is migrated.
  if(url.pathname==='/mcp')return json({error:'Notification service migration is pending.'},503);
  if(url.pathname==='/api/review-requests'&&env.NOTIFICATION_MIGRATION_READY!=='1')return json({error:'Review request delivery is being configured. Please use the current website contact form.'},503);
  if(url.pathname.startsWith('/admin/')||url.pathname.startsWith('/api/admin/')){
   if(!identity(request))return url.pathname.startsWith('/api/')?json({error:'Sign in required.'},401):Response.redirect(url.origin+'/signin/',302);
   if(!portalOwner(request))return json({error:'This inbox is private.'},403);
  }
  if(url.pathname.startsWith('/api/portal'))return portalRequest(request,env);
  if(url.pathname==='/api/admin/review-requests')return listReviewRequests(request,env);
  if(url.pathname.startsWith('/api/')){
   try{return url.pathname==='/api/review-requests'?await handleReviewRequest(request,env):await handleAccount(request,env);}catch{return json({error:'The operation could not be completed.'},500);}
  }
  if((url.pathname==='/account'||url.pathname.startsWith('/account/'))&&!identity(request))return Response.redirect(url.origin+'/signin/',302);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  const response=await env.ASSETS.fetch(request);
  const output=new Headers(response.headers);output.set('X-Content-Type-Options','nosniff');output.set('Referrer-Policy','no-referrer');
  if(url.pathname.startsWith('/account')||url.pathname.startsWith('/admin'))output.set('Cache-Control','private, no-store');
  return new Response(response.body,{status:response.status,headers:output});
 }
};
