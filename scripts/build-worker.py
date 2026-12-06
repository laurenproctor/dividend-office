from pathlib import Path
import base64,json,mimetypes,hashlib,subprocess
subprocess.run(["node_modules/.bin/esbuild","client/email-auth.js","--bundle","--minify","--format=iife","--outfile=public/email-auth.js"],check=True)
root=Path(__file__).resolve().parent.parent
subprocess.run(["node_modules/.bin/esbuild","client/customer-table.js","--bundle","--minify","--format=iife","--global-name=OfficeCustomerTable","--outfile=public/customer-table.js"],check=True)
subprocess.run(["node_modules/.bin/esbuild","client/intelligence-demo.js","--bundle","--minify","--format=iife","--global-name=OfficeIntelligence","--outfile=public/intelligence-demo.js"],check=True)
assets={}
versions={name:hashlib.sha256((root/'public'/name).read_bytes()).hexdigest()[:12] for name in ['style.css','app.js','site-details.js','office-details.js','clerk.js','email-auth.js','portal.js','portal.css','portal-nav.js','dashboard.css','dashboard.js','customer-table.js','intelligence.css','intelligence-demo.js']}
for p in sorted((root/'public').rglob('*')):
 if not p.is_file():continue
 mime=mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
 if mime.startswith('text/') or p.suffix=='.js':mime+='; charset=utf-8'
 data=p.read_bytes()
 if p.suffix=='.html':
  html=data.decode()
  for name,version in versions.items():html=html.replace('/'+name+'\"','/'+name+'?v='+version+'\"')
  data=html.encode()
 assets['/'+p.relative_to(root/'public').as_posix()]={'type':mime,'data':base64.b64encode(data).decode()}
manifest=json.loads((root/'.openai/hosting.json').read_text());manifest.pop('static',None)
(root/'.openai/hosting.json').write_text(json.dumps(manifest,indent=2)+'\n')
(root/'dist/server').mkdir(parents=True,exist_ok=True)
(root/'dist/.openai').mkdir(parents=True,exist_ok=True)
(root/'dist/.openai/hosting.json').write_text(json.dumps(manifest,indent=2)+'\n')
(root/'dist/server/index.js').write_text('const ASSETS='+json.dumps(assets,separators=(',',':'))+';\n'+(root/'worker/email-auth.js').read_text()+'\n'+(root/'worker/accounts.js').read_text()+'\n'+(root/'worker/review-requests.js').read_text()+'\n'+(root/'worker/acton.js').read_text()+'\n'+(root/'worker/prelude.js').read_text()+'\n'+(root/'worker/shopify.js').read_text()+'\n'+(root/'worker/woocommerce.js').read_text()+'\n'+(root/'worker/connection-secrets.js').read_text()+'\n'+(root/'worker/hubspot.js').read_text()+'\n'+(root/'worker/klaviyo.js').read_text()+'\n'+(root/'worker/google-analytics.js').read_text()+'\n'+(root/'worker/salesforce.js').read_text()+'\n'+(root/'worker/demo.js').read_text()+'\n'+(root/'worker/import-quality.js').read_text()+'\n'+(root/'worker/portal.js').read_text()+'\n'+(root/'worker/index.js').read_text())
print(f'Built {len(assets)} assets with a custom 404 handler.')

subprocess.run(["node_modules/.bin/esbuild","dist/server/index.js","--bundle","--minify","--format=esm","--platform=browser","--outfile=dist/server/bundled.js"],check=True)
(root/"dist/server/index.js").write_bytes((root/"dist/server/bundled.js").read_bytes())
(root/"dist/server/bundled.js").unlink()
