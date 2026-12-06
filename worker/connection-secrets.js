const connectionEncoder = new TextEncoder();

function connectionBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function connectionBytes(value) {
  return Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
}

async function connectionKey(env) {
  if (!env.CONNECTION_ENCRYPTION_KEY) throw Error('Connection storage is not configured. Contact Lauren.');
  const raw = connectionBytes(env.CONNECTION_ENCRYPTION_KEY);
  if (raw.length !== 32) throw Error('Connection storage is unavailable.');
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt','decrypt']);
}

async function sealConnectionSecret(env, context, secret) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    {name:'AES-GCM', iv, additionalData:connectionEncoder.encode(context)},
    await connectionKey(env), connectionEncoder.encode(secret),
  );
  return 'v1.' + connectionBase64(iv) + '.' + connectionBase64(data);
}

async function openConnectionSecret(env, context, envelope) {
  const [version, iv, data] = String(envelope).split('.');
  if (version !== 'v1' || !iv || !data) throw Error('Connection storage is unavailable.');
  const decrypted = await crypto.subtle.decrypt(
    {name:'AES-GCM', iv:connectionBytes(iv), additionalData:connectionEncoder.encode(context)},
    await connectionKey(env), connectionBytes(data),
  );
  return new TextDecoder().decode(decrypted);
}
