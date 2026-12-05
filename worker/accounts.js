const json = (data, status=200) => new Response(JSON.stringify(data), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
function identity(request){const userId=request.headers.get('oai-authenticated-user-id'),email=request.headers.get('oai-authenticated-user-email');return userId&&email?{userId,email}:null;}
async function readAccount(db,userId){return db.prepare('SELECT work_email, company, goal, created_at, updated_at FROM accounts WHERE user_id = ?').bind(userId).first();}
async function handleAccount(request,env){
 const url=new URL(request.url),user=identity(request);
 if(!user)return json({error:'Sign in to continue.',signIn:'/signin-with-chatgpt?return_to=%2Fsignup%2F'},401);
 if(url.pathname==='/api/session'&&request.method==='GET')return json({email:user.email});
 if(!env.DB)return json({error:'Account storage is temporarily unavailable. Please try again.'},503);
 if(url.pathname!=='/api/account')return json({error:'Not found.'},404);
 if(request.method==='GET'){
  const account=await readAccount(env.DB,user.userId);return account?json({account}):json({error:'Create your account to continue.'},404);
 }
 if(!['POST','PATCH'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, POST, PATCH'}});
 if(request.headers.get('Origin')!==url.origin)return json({error:'This request could not be verified. Refresh the page and try again.'},403);
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'Use a JSON request.'},415);
 if(Number(request.headers.get('Content-Length')||0)>8192)return json({error:'The form is too long.'},413);
 const bodyText=await request.text();if(bodyText.length>8192)return json({error:'The form is too long.'},413);
 let body;try{body=JSON.parse(bodyText)}catch{return json({error:'Check your form and try again.'},400)}
 if(!body||typeof body!=='object'||Array.isArray(body))return json({error:'Check your form and try again.'},400);
 const now=new Date().toISOString();
 if(request.method==='POST'){
  if(typeof body.workEmail!=='string')return json({error:'Enter your work email.'},400);
  const email=body.workEmail.trim().toLowerCase();if(email.length>254||!(/^[^\s@]+@[^\s@]+\.[^\s@]+$/).test(email))return json({error:'Enter a valid work email.'},400);
  await env.DB.prepare('INSERT INTO accounts (user_id, work_email, created_at, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO NOTHING').bind(user.userId,email,now,now).run();
  return json({account:await readAccount(env.DB,user.userId)},201);
 }
 const account=await readAccount(env.DB,user.userId);if(!account)return json({error:'Create an account before saving your details.'},404);
 if(typeof body.company!=='string'||typeof body.goal!=='string')return json({error:'Enter your company and choose a goal.'},400);
 const company=body.company.trim(),goal=body.goal.trim();
 if(!company||company.length>120)return json({error:'Enter a company name of up to 120 characters.'},400);
 if(!['repeat-orders','customer-benefits','sales-follow-up','exploring'].includes(goal))return json({error:'Choose a goal from the list.'},400);
 await env.DB.prepare('UPDATE accounts SET company = ?, goal = ?, updated_at = ? WHERE user_id = ?').bind(company,goal,now,user.userId).run();
 return json({account:await readAccount(env.DB,user.userId)});
}
