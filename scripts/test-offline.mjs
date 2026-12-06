import {spawnSync} from 'node:child_process';
const scripts=['test-accounts','test-review-requests','test-acton','test-prelude','test-shopify','test-woocommerce','test-hubspot','test-klaviyo','test-google-analytics','test-salesforce','test-demo-data','test-portal','test-agreement-template','test-agreement-ui','test-agreement-preview','test-commercial-schema','test-commercial-math','test-commercial-upgrade','test-cloudflare','validate-artifact'];
for(const name of scripts){const r=spawnSync(process.execPath,['scripts/'+name+'.mjs'],{stdio:'inherit'});if(r.status!==0)process.exit(r.status??1);}
console.log('All offline checks passed. Real-service email-auth test excluded.');
