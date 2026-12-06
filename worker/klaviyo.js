const KLAVIYO_REVISION = '2026-10-15';
const KLAVIYO_VERIFICATION_MS = 10 * 60 * 1000;
const KLAVIYO_FIELDS = 'contact_information.organization_name,timezone,preferred_currency,test_account';

class KlaviyoError extends Error {
  constructor(message, status, needsReconnect = false) {
    super(message);
    this.status = status;
    this.needsReconnect = needsReconnect;
  }
}

async function readKlaviyoAccount(apiKey) {
  const url = new URL('https://a.klaviyo.com/api/accounts');
  url.searchParams.set('fields[account]', KLAVIYO_FIELDS);
  let response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/vnd.api+json',
        Authorization: 'Klaviyo-API-Key ' + apiKey,
        revision: KLAVIYO_REVISION,
      },
      redirect: 'error',
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new KlaviyoError('Klaviyo could not be reached. Try again shortly.', 502);
  }

  if (response.status === 401 || response.status === 403) {
    throw new KlaviyoError('Klaviyo rejected the key or its permissions. Use a private key with Accounts read access.', response.status, true);
  }
  if (response.status === 429) {
    throw new KlaviyoError('Klaviyo is limiting requests. Wait a moment and try again.', 429);
  }
  if (!response.ok) throw new KlaviyoError('Klaviyo could not verify this account. Try again shortly.', 502);

  let data;
  try {
    ({data} = await response.json());
  } catch {
    throw new KlaviyoError('Klaviyo returned an unreadable account response.', 502);
  }
  const account = Array.isArray(data) && data.length === 1 ? data[0] : null;
  const accountId = account?.id;
  if (account?.type !== 'account' || typeof accountId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(accountId)) {
    throw new KlaviyoError('Klaviyo did not return a single account identity. Check the private key.', 502);
  }
  const attributes = account.attributes;
  return {
    accountId,
    accountName: short(attributes?.contact_information?.organization_name, 160) || 'Klaviyo account ' + accountId,
    timeZone: short(attributes?.timezone, 80),
    currency: short(attributes?.preferred_currency, 8),
    testAccount: attributes?.test_account === true ? '1' : '0',
  };
}

async function klaviyoSummary(db, clientId) {
  return await db.prepare('SELECT account_id, account_name, time_zone, currency, test_account, verified_at, status FROM klaviyo_credentials WHERE client_id=?')
    .bind(clientId).first() || null;
}

function klaviyoTaken(db, clientId, accountId) {
  return db.prepare('SELECT client_id FROM klaviyo_credentials WHERE account_id=? AND client_id<>?')
    .bind(accountId, clientId).first();
}

async function klaviyoVerify(db, env, clientId, userId, apiKey) {
  const key = typeof apiKey === 'string' ? apiKey.trim() : '';
  if (!/^pk_[A-Za-z0-9]{10,509}$/.test(key)) {
    throw new KlaviyoError('Enter a Klaviyo private API key starting with pk_.', 400);
  }
  const secret = await sealConnectionSecret(env, 'klaviyo:' + clientId, key);
  const account = await readKlaviyoAccount(key);
  if (await klaviyoTaken(db, clientId, account.accountId)) {
    throw new KlaviyoError('That Klaviyo account is already connected to another client account.', 409);
  }

  const verificationId = crypto.randomUUID();
  const now = Date.now();
  const verifiedAt = new Date(now).toISOString();
  const expiresAt = new Date(now + KLAVIYO_VERIFICATION_MS).toISOString();
  await db.batch([
    db.prepare('DELETE FROM klaviyo_pending WHERE expires_at<=? OR (client_id=? AND user_id=?)').bind(verifiedAt, clientId, userId),
    db.prepare(`INSERT INTO klaviyo_pending
      (id, client_id, user_id, account_id, account_name, time_zone, currency, test_account, secret, verified_at, expires_at)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(verificationId, clientId, userId, account.accountId, account.accountName, account.timeZone,
        account.currency, account.testAccount, secret, verifiedAt, expiresAt),
  ]);
  return json({verificationId, ...account, expiresAt});
}

async function klaviyoConnect(db, clientId, user, body) {
  if (body.confirm !== true) throw new KlaviyoError('Confirm the displayed Klaviyo account before connecting.', 400);
  const verificationId = short(body.verificationId, 36);
  const pending = await db.prepare('SELECT account_id, account_name, expires_at FROM klaviyo_pending WHERE id=? AND client_id=? AND user_id=?')
    .bind(verificationId, clientId, user.userId).first();
  if (!pending || pending.expires_at <= nowISO()) {
    throw new KlaviyoError('This verification expired or was already used. Verify the key again.', 410);
  }
  if (body.accountId !== pending.account_id) {
    throw new KlaviyoError('Confirm the displayed Klaviyo account before connecting.', 400);
  }
  const connectionId = await hashText(clientId + '|Klaviyo');
  const match = 'id=? AND client_id=? AND user_id=? AND account_id=? AND expires_at>?';
  const matchArgs = [verificationId, clientId, user.userId, pending.account_id, nowISO()];
  let saved;
  try {
    [saved] = await db.batch([
      db.prepare(`INSERT INTO klaviyo_credentials
        (client_id, account_id, account_name, time_zone, currency, test_account, secret, verified_at, status)
        SELECT client_id, account_id, account_name, time_zone, currency, test_account, secret, verified_at, 'connected'
        FROM klaviyo_pending WHERE ${match}
        ON CONFLICT(client_id) DO UPDATE SET account_id=excluded.account_id, account_name=excluded.account_name,
        time_zone=excluded.time_zone, currency=excluded.currency, test_account=excluded.test_account,
        secret=excluded.secret, verified_at=excluded.verified_at, status=excluded.status`).bind(...matchArgs),
      db.prepare(`DELETE FROM portal_connections WHERE client_id=? AND provider='Klaviyo' AND id<>?
        AND EXISTS (SELECT 1 FROM klaviyo_pending WHERE ${match})`).bind(clientId, connectionId, ...matchArgs),
      db.prepare(`INSERT INTO portal_connections (id, client_id, provider, status, created_at)
        SELECT ?, client_id, 'Klaviyo', 'connected', verified_at FROM klaviyo_pending WHERE ${match}
        ON CONFLICT(id) DO UPDATE SET status=excluded.status`).bind(connectionId, ...matchArgs),
      db.prepare(`DELETE FROM klaviyo_pending WHERE client_id=?
        AND EXISTS (SELECT 1 FROM klaviyo_pending WHERE ${match})`).bind(clientId, ...matchArgs),
    ]);
  } catch (error) {
    if (await klaviyoTaken(db, clientId, pending.account_id)) {
      throw new KlaviyoError('That Klaviyo account is already connected to another client account.', 409);
    }
    throw error;
  }
  if (!(saved.meta?.changes ?? saved.changes)) {
    throw new KlaviyoError('This verification expired or was already used. Verify the key again.', 410);
  }
  await audit(db, user, clientId, 'klaviyo.connected', pending.account_id);
  await notifyClient(db, clientId, 'Klaviyo connected: ' + pending.account_name + '.');
  return json({connected:true, connection:await klaviyoSummary(db, clientId)}, 201);
}

async function klaviyoTest(db, env, clientId) {
  const saved = await db.prepare('SELECT account_id, secret FROM klaviyo_credentials WHERE client_id=?').bind(clientId).first();
  if (!saved) throw new KlaviyoError('Connect a Klaviyo account first.', 404);

  let account;
  let error;
  try {
    account = await readKlaviyoAccount(await openConnectionSecret(env, 'klaviyo:' + clientId, saved.secret));
    if (account.accountId !== saved.account_id) {
      throw new KlaviyoError('Klaviyo returned a different account. Reconnect and confirm its identity.', 409, true);
    }
  } catch (failure) {
    if (!failure.needsReconnect) throw failure;
    error = failure;
  }

  const status = error ? 'needs_reconnect' : 'connected';
  const credentialUpdate = error
    ? db.prepare('UPDATE klaviyo_credentials SET status=? WHERE client_id=? AND secret=?').bind(status, clientId, saved.secret)
    : db.prepare(`UPDATE klaviyo_credentials SET status=?, verified_at=?, account_name=?, time_zone=?, currency=?, test_account=?
      WHERE client_id=? AND secret=?`).bind(status, nowISO(), account.accountName, account.timeZone, account.currency,
        account.testAccount, clientId, saved.secret);
  const [updated] = await db.batch([
    credentialUpdate,
    db.prepare(`UPDATE portal_connections SET status=? WHERE client_id=? AND provider='Klaviyo'
      AND EXISTS (SELECT 1 FROM klaviyo_credentials WHERE client_id=? AND secret=?)`)
      .bind(status, clientId, clientId, saved.secret),
  ]);
  if (!(updated.meta?.changes ?? updated.changes)) {
    throw new KlaviyoError('The Klaviyo connection changed. Reload and try again.', 409);
  }
  if (error) throw error;
  return json({verified:true, connection:await klaviyoSummary(db, clientId)});
}

async function handleKlaviyo(request, env, client, action, user) {
  const db = env.DB;
  const clientId = client.id;
  try {
    if (action === 'status' && request.method === 'GET') return json({connection:await klaviyoSummary(db, clientId)});
    if (!['verify','connect','test','disconnect','status'].includes(action)) return json({error:'Not found.'}, 404);
    if (request.method !== 'POST' || action === 'status') return json({error:'Method not allowed.'}, 405);

    if (action === 'disconnect') {
      const [removed] = await db.batch([
        db.prepare('DELETE FROM klaviyo_credentials WHERE client_id=?').bind(clientId),
        db.prepare('DELETE FROM klaviyo_pending WHERE client_id=?').bind(clientId),
        db.prepare("UPDATE portal_connections SET status='disconnected' WHERE client_id=? AND provider='Klaviyo' AND status IN ('connected','needs_reconnect')").bind(clientId),
      ]);
      if (removed.meta?.changes ?? removed.changes) {
        await audit(db, user, clientId, 'klaviyo.disconnected');
        await notifyClient(db, clientId, 'Klaviyo disconnected.');
      }
      return json({disconnected:true});
    }

    if (!(await billingState(env, client)).ready || !(await paperworkState(db, client))) {
      return json({error:'Complete billing and required paperwork before connecting Klaviyo.'}, 409);
    }
    if (action === 'test') return await klaviyoTest(db, env, clientId);
    let body;
    try {
      body = await portalJSON(request, 4096);
    } catch {
      return json({error:'Check the form and try again.'}, 400);
    }
    if (action === 'verify') return await klaviyoVerify(db, env, clientId, user.userId, body.apiKey);
    return await klaviyoConnect(db, clientId, user, body);
  } catch (error) {
    if (error instanceof KlaviyoError) return json({error:error.message}, error.status);
    if (error.message === 'Connection storage is not configured. Contact Lauren.') return json({error:error.message}, 503);
    return json({error:'The Klaviyo connection could not complete this request. Try again shortly.'}, 502);
  }
}
