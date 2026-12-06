import {sql} from 'drizzle-orm';
import { index, sqliteTable, text, uniqueIndex, integer, check } from 'drizzle-orm/sqlite-core';

export const klaviyo_credentials = sqliteTable('klaviyo_credentials', {
 client_id: text('client_id').primaryKey(),
 account_id: text('account_id').notNull(),
 account_name: text('account_name').notNull(),
 time_zone: text('time_zone').notNull(),
 currency: text('currency').notNull(),
 test_account: text('test_account').notNull(),
 secret: text('secret').notNull(),
 verified_at: text('verified_at').notNull(),
 status: text('status').notNull(),
}, table => [uniqueIndex('klaviyo_account_tenant_unique').on(table.account_id)]);

export const klaviyo_pending = sqliteTable('klaviyo_pending', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull(),
 user_id: text('user_id').notNull(),
 account_id: text('account_id').notNull(),
 account_name: text('account_name').notNull(),
 time_zone: text('time_zone').notNull(),
 currency: text('currency').notNull(),
 test_account: text('test_account').notNull(),
 secret: text('secret').notNull(),
 verified_at: text('verified_at').notNull(),
 expires_at: text('expires_at').notNull(),
});
export const accounts = sqliteTable('accounts', {
 userId: text('user_id').primaryKey(),
 workEmail: text('work_email').notNull(),
 company: text('company').notNull().default(''),
 goal: text('goal').notNull().default(''),
 createdAt: text('created_at').notNull(),
 updatedAt: text('updated_at').notNull(),
});
export const reviewRequests = sqliteTable('review_requests', {
 id: text('id').primaryKey(),
 name: text('name').notNull(),
 email: text('email').notNull(),
 company: text('company').notNull(),
 emailPlatform: text('email_platform').notNull().default(''),
 submittedAt: text('submitted_at').notNull(),
 sourceUserId: text('source_user_id'),
 notificationStatus: text('notification_status').notNull().default('pending'),
 notificationMessageId: text('notification_message_id'),
 notificationError: text('notification_error'),
 notificationUpdatedAt: text('notification_updated_at'),
 isTest: text('is_test').notNull().default('0'),
});

export const portal_profiles = sqliteTable('portal_profiles', {
 user_id: text('user_id').primaryKey(),
 first_name: text('first_name').notNull().default(''),
 last_name: text('last_name').notNull().default(''),
 avatar_key: text('avatar_key').notNull().default(''),
 updated_at: text('updated_at').notNull().default(''),
});

export const portal_clients = sqliteTable('portal_clients', {
 id: text('id').primaryKey(),
 name: text('name').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
 billing_customer_id: text('billing_customer_id').notNull().default(''),
 stripe_price_id: text('stripe_price_id').notNull().default(''),
 billing_waived: text('billing_waived').notNull().default('0'),
 paperwork_waived: text('paperwork_waived').notNull().default('0'),
});

export const portal_members = sqliteTable('portal_members', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 user_id: text('user_id').notNull().default(''),
 email: text('email').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
});

export const portal_invites = sqliteTable('portal_invites', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 email: text('email').notNull().default(''),
 token_hash: text('token_hash').notNull().default(''),
 expires_at: text('expires_at').notNull().default(''),
 accepted_by: text('accepted_by').notNull().default(''),
 revoked_at: text('revoked_at').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
});

export const portal_documents = sqliteTable('portal_documents', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 title: text('title').notNull().default(''),
 kind: text('kind').notNull().default(''),
 body: text('body').notNull().default(''),
 body_hash: text('body_hash').notNull().default(''),
 required: text('required').notNull().default('1'),
 created_at: text('created_at').notNull().default(''),
});

export const portal_signatures = sqliteTable('portal_signatures', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 document_id: text('document_id').notNull().default(''),
 user_id: text('user_id').notNull().default(''),
 email: text('email').notNull().default(''),
 signer_name: text('signer_name').notNull().default(''),
 body_hash: text('body_hash').notNull().default(''),
 consent: text('consent').notNull().default(''),
 signed_at: text('signed_at').notNull().default(''),
 user_agent: text('user_agent').notNull().default(''),
});

export const portal_connections = sqliteTable('portal_connections', {
 details: text('details').notNull().default(''),
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 provider: text('provider').notNull().default(''),
 status: text('status').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
});

export const portal_imports = sqliteTable('portal_imports', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 source: text('source').notNull().default(''),
 record_type: text('record_type').notNull().default(''),
 mapping: text('mapping').notNull().default(''),
 row_count: text('row_count').notNull().default(''),
 created_by: text('created_by').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
});

export const portal_records = sqliteTable('portal_records', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 source: text('source').notNull().default(''),
 record_type: text('record_type').notNull().default(''),
 external_id: text('external_id').notNull().default(''),
 payload: text('payload').notNull().default(''),
 import_id: text('import_id').notNull().default(''),
 updated_at: text('updated_at').notNull().default(''),
}, table => [
 index('portal_records_client_type_source_idx').on(table.client_id, table.record_type, table.source),
 index('portal_records_client_updated_idx').on(table.client_id, table.updated_at),
]);

export const portal_segments = sqliteTable('portal_segments', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 name: text('name').notNull().default(''),
 definition: text('definition').notNull().default('{}'),
 created_by: text('created_by').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
 updated_at: text('updated_at').notNull().default(''),
}, table => [index('portal_segments_client_updated_idx').on(table.client_id, table.updated_at)]);

export const portal_audience_snapshots = sqliteTable('portal_audience_snapshots', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 segment_id: text('segment_id').notNull().default(''),
 name: text('name').notNull().default(''),
 definition: text('definition').notNull().default('{}'),
 audience: text('audience').notNull().default('[]'),
 row_count: text('row_count').notNull().default('0'),
 created_by: text('created_by').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
}, table => [index('portal_audience_snapshots_client_created_idx').on(table.client_id, table.created_at)]);

export const portal_notifications = sqliteTable('portal_notifications', {
 id: text('id').primaryKey(),
 user_id: text('user_id').notNull().default(''),
 client_id: text('client_id').notNull().default(''),
 message: text('message').notNull().default(''),
 read_at: text('read_at').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
});

export const portal_audit = sqliteTable('portal_audit', {
 id: text('id').primaryKey(),
 client_id: text('client_id').notNull().default(''),
 user_id: text('user_id').notNull().default(''),
 action: text('action').notNull().default(''),
 detail: text('detail').notNull().default(''),
 created_at: text('created_at').notNull().default(''),
});

export const portal_files = sqliteTable('portal_files', {id:text('id').primaryKey(),client_id:text('client_id').notNull(),title:text('title').notNull(),object_key:text('object_key').notNull(),created_at:text('created_at').notNull()});

export const portal_owner_binding=sqliteTable('portal_owner_binding',{id:text('id').primaryKey(),user_id:text('user_id').notNull(),created_at:text('created_at').notNull()});

export const acton_credentials=sqliteTable('acton_credentials',{client_id:text('client_id').primaryKey(),region:text('region').notNull(),account_id:text('account_id').notNull(),account_name:text('account_name').notNull(),user_email:text('user_email').notNull(),secret:text('secret').notNull(),verified_at:text('verified_at').notNull(),status:text('status').notNull()},table=>[uniqueIndex('acton_account_tenant_unique').on(table.region,table.account_id)]);
export const acton_pending=sqliteTable('acton_pending',{id:text('id').primaryKey(),client_id:text('client_id').notNull(),user_id:text('user_id').notNull(),region:text('region').notNull(),account_id:text('account_id').notNull(),account_name:text('account_name').notNull(),user_email:text('user_email').notNull(),secret:text('secret').notNull(),expires_at:text('expires_at').notNull(),consumed_at:text('consumed_at').notNull()});
export const prelude_credentials=sqliteTable('prelude_credentials',{client_id:text('client_id').primaryKey(),cluster_url:text('cluster_url').notNull(),database_name:text('database_name').notNull(),username:text('username').notNull(),secret:text('secret').notNull(),verified_at:text('verified_at').notNull(),status:text('status').notNull()},table=>[uniqueIndex('prelude_database_tenant_unique').on(table.cluster_url,table.database_name)]);
export const prelude_pending=sqliteTable('prelude_pending',{id:text('id').primaryKey(),client_id:text('client_id').notNull(),user_id:text('user_id').notNull(),cluster_url:text('cluster_url').notNull(),database_name:text('database_name').notNull(),username:text('username').notNull(),secret:text('secret').notNull(),expires_at:text('expires_at').notNull(),consumed_at:text('consumed_at').notNull()});
export const shopify_credentials=sqliteTable('shopify_credentials',{client_id:text('client_id').primaryKey(),shop_id:text('shop_id').notNull(),shop_domain:text('shop_domain').notNull(),shop_name:text('shop_name').notNull(),primary_domain:text('primary_domain').notNull(),scopes:text('scopes').notNull(),secret:text('secret').notNull(),verified_at:text('verified_at').notNull(),status:text('status').notNull()},table=>[uniqueIndex('shopify_store_tenant_unique').on(table.shop_id)]);
export const shopify_pending=sqliteTable('shopify_pending',{id:text('id').primaryKey(),client_id:text('client_id').notNull(),user_id:text('user_id').notNull(),shop_id:text('shop_id').notNull(),shop_domain:text('shop_domain').notNull(),shop_name:text('shop_name').notNull(),primary_domain:text('primary_domain').notNull(),scopes:text('scopes').notNull(),secret:text('secret').notNull(),expires_at:text('expires_at').notNull(),consumed_at:text('consumed_at').notNull()});
export const woocommerce_credentials=sqliteTable('woocommerce_credentials',{client_id:text('client_id').primaryKey(),store_url:text('store_url').notNull(),store_name:text('store_name').notNull(),wc_version:text('wc_version').notNull(),wp_version:text('wp_version').notNull(),secret:text('secret').notNull(),verified_at:text('verified_at').notNull(),status:text('status').notNull()},table=>[uniqueIndex('woocommerce_store_tenant_unique').on(table.store_url)]);
export const woocommerce_pending=sqliteTable('woocommerce_pending',{id:text('id').primaryKey(),client_id:text('client_id').notNull(),user_id:text('user_id').notNull(),store_url:text('store_url').notNull(),store_name:text('store_name').notNull(),wc_version:text('wc_version').notNull(),wp_version:text('wp_version').notNull(),secret:text('secret').notNull(),expires_at:text('expires_at').notNull(),consumed_at:text('consumed_at').notNull()});
export const hubspot_credentials=sqliteTable('hubspot_credentials',{client_id:text('client_id').primaryKey(),account_id:text('account_id').notNull(),account_name:text('account_name').notNull(),time_zone:text('time_zone').notNull(),currency:text('currency').notNull(),data_hosting_location:text('data_hosting_location').notNull(),auth_type:text('auth_type').notNull(),api_version:text('api_version').notNull(),secret:text('secret').notNull(),verified_at:text('verified_at').notNull(),status:text('status').notNull()},table=>[uniqueIndex('hubspot_account_tenant_unique').on(table.account_id)]);
export const hubspot_pending=sqliteTable('hubspot_pending',{id:text('id').primaryKey(),client_id:text('client_id').notNull(),user_id:text('user_id').notNull(),account_id:text('account_id').notNull(),account_name:text('account_name').notNull(),time_zone:text('time_zone').notNull(),currency:text('currency').notNull(),data_hosting_location:text('data_hosting_location').notNull(),auth_type:text('auth_type').notNull(),api_version:text('api_version').notNull(),secret:text('secret').notNull(),expires_at:text('expires_at').notNull(),consumed_at:text('consumed_at').notNull()});
export const google_analytics_credentials=sqliteTable('google_analytics_credentials',{client_id:text('client_id').primaryKey(),property_id:text('property_id').notNull(),property_name:text('property_name').notNull(),time_zone:text('time_zone').notNull(),currency_code:text('currency_code').notNull(),service_account_email:text('service_account_email').notNull(),secret:text('secret').notNull(),verified_at:text('verified_at').notNull(),status:text('status').notNull()},table=>[uniqueIndex('google_analytics_property_tenant_unique').on(table.property_id)]);
export const google_analytics_pending=sqliteTable('google_analytics_pending',{id:text('id').primaryKey(),client_id:text('client_id').notNull(),user_id:text('user_id').notNull(),property_id:text('property_id').notNull(),property_name:text('property_name').notNull(),time_zone:text('time_zone').notNull(),currency_code:text('currency_code').notNull(),service_account_email:text('service_account_email').notNull(),secret:text('secret').notNull(),expires_at:text('expires_at').notNull(),consumed_at:text('consumed_at').notNull()});
export const salesforce_credentials=sqliteTable('salesforce_credentials',{client_id:text('client_id').primaryKey(),org_id:text('org_id').notNull(),org_name:text('org_name').notNull(),org_type:text('org_type').notNull(),is_sandbox:text('is_sandbox').notNull(),login_url:text('login_url').notNull(),instance_url:text('instance_url').notNull(),secret:text('secret').notNull(),verified_at:text('verified_at').notNull(),status:text('status').notNull()},table=>[uniqueIndex('salesforce_org_tenant_unique').on(table.org_id)]);
export const salesforce_pending=sqliteTable('salesforce_pending',{id:text('id').primaryKey(),client_id:text('client_id').notNull(),user_id:text('user_id').notNull(),org_id:text('org_id').notNull(),org_name:text('org_name').notNull(),org_type:text('org_type').notNull(),is_sandbox:text('is_sandbox').notNull(),login_url:text('login_url').notNull(),instance_url:text('instance_url').notNull(),secret:text('secret').notNull(),expires_at:text('expires_at').notNull(),consumed_at:text('consumed_at').notNull()});

export const office_engagements=sqliteTable('office_engagements',{
 id: text('id').primaryKey().notNull(),
 client_id: text('client_id').notNull().references(()=>portal_clients.id),
 name: text('name').notNull(),
 state: text('state').notNull(),
 draft_body: text('draft_body').notNull(),
 start_date: text('start_date').notNull(),
 setup_cents: integer('setup_cents').notNull(),
 project_cents: integer('project_cents').notNull(),
 monthly_cents: integer('monthly_cents').notNull(),
 signer_email: text('signer_email').notNull(),
 document_id: text('document_id').references(()=>portal_documents.id),
 owner_signer: text('owner_signer'),
 owner_actor: text('owner_actor'),
 owner_email: text('owner_email'),
 owner_signed_at: text('owner_signed_at'),
 owner_hash: text('owner_hash'),
 created_at: text('created_at').notNull(),
 updated_at: text('updated_at').notNull(),
 draft_token: text('draft_token').notNull().default('')
},t=>[check('office_engagements_state',sql`state IN ('draft','sent','executed','onboarding','active','suspended','closed','terminated','withdrawn')`),check('office_engagements_fees',sql`setup_cents>=0 AND project_cents>=0 AND monthly_cents>=0`),index('office_engagements_client').on(t.client_id,t.created_at),uniqueIndex('office_engagements_document_id_unique').on(t.document_id)]);
export const office_engagement_events=sqliteTable('office_engagement_events',{
 id: text('id').primaryKey().notNull(),
 engagement_id: text('engagement_id').notNull().references(()=>office_engagements.id),
 client_id: text('client_id').notNull().references(()=>portal_clients.id),
 actor_id: text('actor_id').notNull(),
 event: text('event').notNull(),
 created_at: text('created_at').notNull()
},t=>[index('office_engagement_events_lookup').on(t.engagement_id,t.created_at)]);
export const office_invoices=sqliteTable('office_invoices',{
 id: text('id').primaryKey().notNull(),
 client_id: text('client_id').notNull().references(()=>portal_clients.id),
 engagement_id: text('engagement_id').notNull().references(()=>office_engagements.id),
 agreement_hash: text('agreement_hash').notNull(),
 fee_kind: text('fee_kind').notNull(),
 period: text('period').notNull(),
 amount_cents: integer('amount_cents').notNull(),
 issued_on: text('issued_on').notNull(),
 due_on: text('due_on').notNull(),
 created_by: text('created_by').notNull(),
 created_at: text('created_at').notNull()
},t=>[check('office_invoices_amount',sql`amount_cents>0`),check('office_invoices_kind',sql`fee_kind IN ('setup','project','monthly')`),index('office_invoices_client').on(t.client_id,t.due_on),uniqueIndex('office_invoices_engagement_id_fee_kind_period_unique').on(t.engagement_id,t.fee_kind,t.period)]);
export const office_payments=sqliteTable('office_payments',{
 id: text('id').primaryKey().notNull(),
 invoice_id: text('invoice_id').notNull().references(()=>office_invoices.id),
 client_id: text('client_id').notNull().references(()=>portal_clients.id),
 amount_cents: integer('amount_cents').notNull(),
 received_on: text('received_on').notNull(),
 reference: text('reference').notNull(),
 created_by: text('created_by').notNull(),
 created_at: text('created_at').notNull()
},t=>[check('office_payments_amount',sql`amount_cents>0`),index('office_payments_invoice').on(t.invoice_id),uniqueIndex('office_payments_client_id_reference_unique').on(t.client_id,t.reference)]);

export const office_agreement_revisions=sqliteTable('office_agreement_revisions',{
 id:text('id').primaryKey().notNull(),engagement_id:text('engagement_id').notNull().references(()=>office_engagements.id),client_id:text('client_id').notNull().references(()=>portal_clients.id),version:integer('version').notNull(),status:text('status').notNull(),terms_json:text('terms_json').notNull(),body:text('body').notNull(),body_hash:text('body_hash').notNull(),actor_id:text('actor_id').notNull(),created_at:text('created_at').notNull()
},t=>[uniqueIndex('office_agreement_revisions_engagement_version_unique').on(t.engagement_id,t.version),check('office_agreement_revisions_status',sql`status IN ('draft','internal_review')`)]);
