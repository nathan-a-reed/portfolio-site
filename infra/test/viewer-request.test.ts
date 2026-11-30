import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

interface Request {
  uri: string;
  headers: Record<string, { value: string }>;
  querystring: Record<string, { value: string; multiValue?: { value: string }[] }>;
}

interface Response {
  statusCode: number;
  headers: Record<string, { value: string }>;
}

type Handler = (event: { request: Request }) => Promise<Request | Response>;

interface CredentialStore {
  get(key: string): Promise<string>;
}

// CloudFront Functions are plain scripts with a global `handler`, so the file runs as is in a
// fresh context, without Node.js globals. Environments that require credentials also get the
// `credentialStore` and `crypto` the stack prepends, replaced here with fakes.
const source = readFileSync(new URL('../lib/functions/viewer-request.js', import.meta.url), 'utf8');

function loadHandler(globals: Record<string, unknown> = {}): Handler {
  return runInNewContext(`${source}\nhandler;`, globals) as Handler;
}

function request(uri: string, host = 'nathanreed.dev', querystring: Request['querystring'] = {}) {
  return { request: { uri, headers: { host: { value: host } }, querystring } };
}

function basicToken(username: string, secret: string): string {
  return Buffer.from(`${username}:${secret}`).toString('base64');
}

function storeWith(entries: Record<string, string>): CredentialStore {
  return {
    get: (key) => {
      const value = entries[key];
      return value === undefined
        ? Promise.reject(new Error(`Key ${key} not found`))
        : Promise.resolve(value);
    },
  };
}

function withCredentials(store: CredentialStore): Handler {
  return loadHandler({ credentialStore: store, crypto: { createHash } });
}

function signedIn(uri: string, token: string) {
  const event = request(uri, 'test.nathanreed.dev');
  return {
    request: {
      ...event.request,
      headers: { ...event.request.headers, authorization: { value: `Basic ${token}` } },
    },
  };
}

const hashOf = (token: string) => createHash('sha256').update(token).digest('hex');

describe('viewer request function', () => {
  const handler = loadHandler();

  it('serves the home page from index.html', async () => {
    expect(await handler(request('/'))).toMatchObject({ uri: '/index.html' });
  });

  it('maps a clean URL to its HTML file', async () => {
    expect(await handler(request('/work/nasa-rag'))).toMatchObject({
      uri: '/work/nasa-rag.html',
    });
  });

  it('leaves files with an extension alone', async () => {
    expect(await handler(request('/_astro/site.css'))).toMatchObject({ uri: '/_astro/site.css' });
  });

  it('redirects a trailing slash to the clean URL', async () => {
    expect(await handler(request('/about/'))).toMatchObject({
      statusCode: 301,
      headers: { location: { value: '/about' } },
    });
  });

  it('redirects www to the apex domain and keeps the path and query', async () => {
    expect(
      await handler(request('/work', 'www.nathanreed.dev', { ref: { value: 'cv' } })),
    ).toMatchObject({
      statusCode: 301,
      headers: { location: { value: 'https://nathanreed.dev/work?ref=cv' } },
    });
  });
});

describe('viewer request function with required credentials', () => {
  const token = basicToken('owner', 'n4C2f8Qx-7sVbT1kLmP0wZr9yEoJdHaU3iGcXe6Ytq5');
  const handler = withCredentials(storeWith({ 'credential-hash': hashOf(token) }));

  it('asks for basic credentials when the request has none', async () => {
    expect(await handler(request('/', 'test.nathanreed.dev'))).toMatchObject({
      statusCode: 401,
      headers: { 'www-authenticate': { value: expect.stringMatching(/^Basic /) as string } },
    });
  });

  it('rejects a wrong secret', async () => {
    const response = await handler(signedIn('/', basicToken('owner', 'wrong')));
    expect(response).toMatchObject({ statusCode: 401 });
  });

  it('serves the page for matching credentials', async () => {
    expect(await handler(signedIn('/about', token))).toMatchObject({ uri: '/about.html' });
  });

  it('accepts the scheme name in any case', async () => {
    const event = signedIn('/', token);
    event.request.headers.authorization = { value: `basic ${token}` };
    expect(await handler(event)).toMatchObject({ uri: '/index.html' });
  });

  it('denies every request when no credential is stored', async () => {
    const unconfigured = withCredentials(storeWith({}));
    expect(await unconfigured(signedIn('/', token))).toMatchObject({ statusCode: 401 });
  });
});
