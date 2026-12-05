import { handleContact, type Env } from './contact';

// Static files are served straight from ./dist (see wrangler.jsonc).
// Only /api/* reaches this Worker.
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contact') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
      return handleContact(request, env);
    }
    return new Response('Not found', { status: 404 });
  },
};
