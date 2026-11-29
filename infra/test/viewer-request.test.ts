import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

interface Request {
  uri: string;
  headers: Record<string, { value: string }>;
  querystring: Record<string, { value: string; multiValue?: { value: string }[] }>;
}

interface Redirect {
  statusCode: number;
  headers: { location: { value: string } };
}

// CloudFront Functions are plain scripts with a global `handler`, so the file runs as is in a
// fresh context, without Node.js globals.
const source = readFileSync(new URL('../lib/functions/viewer-request.js', import.meta.url), 'utf8');
const handler = runInNewContext(`${source}\nhandler;`) as (event: {
  request: Request;
}) => Request | Redirect;

function run(uri: string, host = 'nathanreed.dev', querystring: Request['querystring'] = {}) {
  return handler({ request: { uri, headers: { host: { value: host } }, querystring } });
}

describe('viewer request function', () => {
  it('serves the home page from index.html', () => {
    expect(run('/')).toMatchObject({ uri: '/index.html' });
  });

  it('maps a clean URL to its HTML file', () => {
    expect(run('/work/nasa-rag')).toMatchObject({ uri: '/work/nasa-rag.html' });
  });

  it('leaves files with an extension alone', () => {
    expect(run('/_astro/site.css')).toMatchObject({ uri: '/_astro/site.css' });
  });

  it('redirects a trailing slash to the clean URL', () => {
    expect(run('/about/')).toMatchObject({
      statusCode: 301,
      headers: { location: { value: '/about' } },
    });
  });

  it('redirects www to the apex domain and keeps the path and query', () => {
    expect(run('/work', 'www.nathanreed.dev', { ref: { value: 'cv' } })).toMatchObject({
      statusCode: 301,
      headers: { location: { value: 'https://nathanreed.dev/work?ref=cv' } },
    });
  });
});
