const { httpError } = require('./http');

let cachedToken;

async function getToken() {
  if (cachedToken?.expiresAt > Date.now() + 60_000) return cachedToken.value;
  if (!process.env.IDENTITY_ENDPOINT || !process.env.IDENTITY_HEADER) {
    throw httpError(503, 'Almacenamiento no configurado');
  }
  const endpoint = new URL(process.env.IDENTITY_ENDPOINT);
  endpoint.searchParams.set('api-version', '2019-08-01');
  endpoint.searchParams.set('resource', 'https://storage.azure.com/');
  const response = await fetch(endpoint, {
    headers: { 'X-IDENTITY-HEADER': process.env.IDENTITY_HEADER },
    signal: AbortSignal.timeout(4500),
    redirect: 'error'
  });
  if (!response.ok) throw httpError(503, 'Identidad de almacenamiento no disponible');
  const token = await response.json();
  cachedToken = { value: token.access_token, expiresAt: Number(token.expires_on) * 1000 };
  return cachedToken.value;
}

async function recordSnapshot(method, recordId, payload) {
  const account = process.env.AZURE_STORAGE_ACCOUNT;
  if (!account || !/^[a-z0-9]{3,24}$/.test(account)) throw httpError(503, 'Almacenamiento no configurado');
  const uri = `https://${account}.blob.core.windows.net/medical-documents/atencion-${recordId}.json`;
  const response = await fetch(uri, {
    method,
    headers: {
      Authorization: `Bearer ${await getToken()}`,
      'x-ms-version': '2021-12-02',
      ...(method === 'PUT' ? { 'x-ms-blob-type': 'BlockBlob', 'Content-Type': 'application/json' } : {})
    },
    body: payload == null ? undefined : JSON.stringify(payload),
    signal: AbortSignal.timeout(7000),
    redirect: 'error'
  });
  if (response.status === 404) throw httpError(404, 'No se encontró la copia de la atención');
  if (!response.ok) throw httpError(503, 'No se pudo acceder al almacenamiento');
  return method === 'GET' ? response.json() : null;
}

module.exports = { recordSnapshot };
