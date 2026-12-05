// POST /api/contact, routed by worker/index.ts.
// Secrets (Workers > Settings > Variables and Secrets):
//   TURNSTILE_SECRET  - Turnstile secret key (optional until you enable Turnstile)
//   RESEND_API_KEY    - Resend API key
//   CONTACT_TO        - address that receives messages
//   CONTACT_FROM      - verified sender, e.g. "Website <no-reply@yourdomain.com>"

export interface Env {
  TURNSTILE_SECRET?: string;
  RESEND_API_KEY: string;
  CONTACT_TO: string;
  CONTACT_FROM: string;
}

const MIN_FILL_MS = 3000;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function handleContact(request: Request, env: Env): Promise<Response> {
  const form = await request.formData();
  const field = (k: string) => String(form.get(k) ?? '').trim();

  // Honeypot: pretend success so bots learn nothing.
  if (field('website')) return json({ ok: true });

  // Time check: humans need a few seconds to fill the form. The page stamps `ts` on load.
  // Missing, invalid, future or too-fresh stamps get the same silent fake success.
  const stamped = Number(field('ts'));
  const age = Date.now() - stamped;
  if (!(stamped > 0) || !Number.isFinite(age) || age < MIN_FILL_MS) return json({ ok: true });

  const name = field('name');
  const email = field('email');
  const message = field('message');

  if (!name || name.length > 120) return json({ error: 'Please enter your name.' }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200)
    return json({ error: 'Please enter a valid email.' }, 400);
  if (message.length < 20 || message.length > 4000)
    return json({ error: 'Message must be 20 to 4000 characters.' }, 400);

  if (env.TURNSTILE_SECRET) {
    const token = field('cf-turnstile-response');
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get('CF-Connecting-IP') ?? '',
      }),
    });
    const result = (await verify.json()) as { success: boolean };
    if (!result.success) return json({ error: 'Spam check failed. Please try again.' }, 400);
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${env.RESEND_API_KEY}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: `Adelin Work enquiry from ${name}`,
      html: `<p><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)})</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    }),
  });

  if (!res.ok) return json({ error: 'Could not send the message. Please email me instead.' }, 502);
  return json({ ok: true });
}
