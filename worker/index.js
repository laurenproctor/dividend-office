export default {
  async fetch(request, env = {}) {
    const authResponse=await emailAuthRequest(request,env);if(authResponse)return authResponse;
    const initialURL=new URL(request.url);
    if(!initialURL.pathname.startsWith('/admin/')&&!initialURL.pathname.startsWith('/mcp')&&!initialURL.pathname.startsWith('/api/admin/'))request=await withEmailIdentity(request,env);
    const url = new URL(request.url);
    if(url.pathname.startsWith('/api/portal'))return portalRequest(request,env);
    if(url.pathname==='/mcp'&&request.method==='POST')return handleReviewMCP(request,env);
    if(url.pathname==='/api/admin/review-requests'&&request.method==='GET')return listReviewRequests(request,env);
    if(url.pathname.startsWith('/admin/')){if(!identity(request))return Response.redirect(url.origin+'/signin-with-chatgpt?return_to=%2Fadmin%2Frequests%2F',302);if(!isReviewAdmin(request))return new Response('This inbox is private.',{status:403,headers:{'Cache-Control':'no-store'}});}
    if (url.pathname.startsWith('/api/')) {
      try { return url.pathname==='/api/review-requests'?await handleReviewRequest(request,env):await handleAccount(request,env); } catch { return json({error:'We could not save your account. Please try again.'},500); }
    }
    if (url.pathname === '/account/' || url.pathname === '/account') {
      const user=identity(request);
      if(!user)return Response.redirect(url.origin+'/signin/',302);

    }
    if (!['GET', 'HEAD'].includes(request.method)) return new Response('Method not allowed', {status:405,headers:{Allow:'GET, HEAD'}});
    let path;
    try { path = decodeURIComponent(url.pathname); } catch { return new Response('Invalid address', {status:400}); }
    let key = path.endsWith('/') ? path + 'index.html' : path;
    if (!ASSETS[key] && ASSETS[path + '/index.html']) return Response.redirect(url.origin + path + '/' + url.search, 308);
    const found = ASSETS[key];
    const asset = found || ASSETS['/404.html'];
    let status = found ? 200 : 404;
    const headers = new Headers({'Content-Type':asset.type,'Cache-Control':asset.type.startsWith('text/html')?'no-cache':'public, max-age=3600','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});
    const binary = atob(asset.data);
    let start = 0, end = binary.length - 1;
    if (asset.type === 'video/mp4') {
      headers.set('Accept-Ranges','bytes');
      const range = request.headers.get('Range');
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match || (!match[1] && !match[2])) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${binary.length}`}});
        if (!match[1]) start = Math.max(0,binary.length - Number(match[2]));
        else { start = Number(match[1]); if (match[2]) end = Math.min(end,Number(match[2])); }
        if (start > end || start >= binary.length) return new Response(null,{status:416,headers:{'Content-Range':`bytes */${binary.length}`}});
        headers.set('Content-Range',`bytes ${start}-${end}/${binary.length}`);status=206;
      }
    }
    headers.set('Content-Length',String(end-start+1));
    if(request.method==='HEAD') return new Response(null,{status,headers});
    const bytes = Uint8Array.from(binary.slice(start,end+1),char=>char.charCodeAt(0));
    return new Response(bytes,{status,headers});
  }
};
