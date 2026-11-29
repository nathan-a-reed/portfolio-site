import type { APIRoute } from 'astro';
import { SITE_ENV } from 'astro:env/server';
import { robotsTxt } from '../lib/robots';

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('`site` must be set in astro.config.ts');
  return new Response(robotsTxt(SITE_ENV, site), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
