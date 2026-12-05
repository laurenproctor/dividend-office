// Cloudflare Free gateway. The Sites application remains the single data backend.
const SOURCE='https://dividend-office-studio.laurenproctor.chatgpt.site';
const jsonError=(error,status)=>new Response(JSON.stringify({error}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export default {async fetch(request){
 const url=new URL(request.url);
 if(url.pathname==='/mcp'||url.pathname.startsWith('/api/admin/'))return jsonError('Use the existing private office inbox.',403);
 if(url.pathname.startsWith('/admin/')||['/signin-with-chatgpt','/signout-with-chatgpt','/callback'].includes(url.pathname))return Response.redirect(SOURCE+url.pathname+url.search,302);
 const write=!['GET','HEAD','OPTIONS'].includes(request.method);
 if(write&&request.headers.get('Origin')!==url.origin)return jsonError('Refresh the page and try again.',403);
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{Allow:'GET, HEAD, POST, PATCH, OPTIONS'}});
 const target=new URL(SOURCE),headers=new Headers();target.pathname=url.pathname;target.search=url.search;
 for(const key of ['Accept','Accept-Language','Content-Type','Range','If-None-Match','If-Modified-Since','User-Agent']){const value=request.headers.get(key);if(value)headers.set(key,value);}
 // Forward only the app's signed session, never platform identity or authorization headers.
 if(url.pathname.startsWith('/api/')){const session=request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-office_session=([^;]+)/)?.[1];if(session)headers.set('Cookie','__Host-office_session='+session);}
 if(write)headers.set('Origin',SOURCE);
 let upstream;try{upstream=await fetch(target,{method:request.method,headers,body:write?request.body:undefined,redirect:'manual'});}catch{return jsonError('The office could not be reached. Try again shortly.',502);}
 const responseHeaders=new Headers(upstream.headers);responseHeaders.delete('Set-Cookie');
 const cookies=typeof upstream.headers.getSetCookie==='function'?upstream.headers.getSetCookie():[upstream.headers.get('Set-Cookie')].filter(Boolean);const cookie=cookies.find(c=>c.startsWith('__Host-office_session='));if(cookie)responseHeaders.set('Set-Cookie',cookie);
 const location=upstream.headers.get('Location');if(location){const destination=new URL(location,SOURCE);if(destination.origin===SOURCE&&!['/signin-with-chatgpt','/signout-with-chatgpt','/callback'].includes(destination.pathname)&&!destination.pathname.startsWith('/admin/')){destination.protocol=url.protocol;destination.host=url.host;responseHeaders.set('Location',destination.href);}}
 responseHeaders.set('Referrer-Policy','no-referrer');responseHeaders.set('X-Content-Type-Options','nosniff');
 if(url.pathname.startsWith('/api/')||cookie)responseHeaders.set('Cache-Control','private, no-store');
 return new Response(upstream.body,{status:upstream.status,statusText:upstream.statusText,headers:responseHeaders});
}};
