export class PublicApiError extends Error {
  constructor(message, { provider = 'public-api', status = 0, code = '' } = {}) {
    super(String(message || 'Falha em API pública.').slice(0, 500));
    this.name = 'PublicApiError';
    this.provider = provider;
    this.status = status;
    this.code = code;
  }
}

async function fetchPublicResponse(url, {
  provider = 'public-api',
  timeoutMs = Number(process.env.PUBLIC_API_TIMEOUT_MS || 8000),
  fetchImpl = globalThis.fetch,
  headers = {},
} = {}) {
  if (typeof fetchImpl !== 'function') throw new TypeError('fetch não está disponível neste ambiente.');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), Math.max(500, Number(timeoutMs) || 8000));
  timeout.unref?.();

  try {
    const response = await fetchImpl(url, {
      method: 'GET',
      headers: {
        Accept: '*/*',
        'User-Agent': 'Proton-System/1.10.3',
        ...headers,
      },
      signal: controller.signal,
    });
    const raw = await response.text();

    if (!response.ok) {
      throw new PublicApiError(`HTTP ${response.status}`, {
        provider,
        status: response.status,
        code: response.status === 429 ? 'rate_limited' : 'http_error',
      });
    }

    return { response, raw };
  } catch (error) {
    if (error instanceof PublicApiError) throw error;
    if (error?.name === 'AbortError') {
      throw new PublicApiError(`Tempo limite excedido ao consultar ${provider}.`, {
        provider,
        code: 'timeout',
      });
    }
    throw new PublicApiError(error?.message || `Falha de rede ao consultar ${provider}.`, {
      provider,
      code: 'network_error',
    });
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchPublicJson(url, options = {}) {
  const provider = options.provider || 'public-api';
  const { response, raw } = await fetchPublicResponse(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.headers || {}),
    },
  });

  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    throw new PublicApiError(`${provider} retornou uma resposta que não é JSON.`, {
      provider,
      status: response.status,
      code: 'invalid_json',
    });
  }
}

export async function fetchPublicText(url, options = {}) {
  const { raw } = await fetchPublicResponse(url, options);
  return raw;
}
