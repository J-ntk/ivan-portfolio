import { site } from '@/data/site';

type Body = { name?: string; email?: string; type?: string; budget?: string; message?: string; company?: string };

const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export async function POST(request: Request) {
  let body: Body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }

  // honeypot: real people never fill this hidden field
  if (clean(body.company, 200)) return Response.json({ ok: true });

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const type = clean(body.type, 60);
  const budget = clean(body.budget, 60);
  const message = clean(body.message, 5000);

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ error: 'Please add your name, a valid email and a message.' }, { status: 422 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    // no email service configured yet: the form falls back to the visitor's email app
    return Response.json({ fallback: true }, { status: 503 });
  }

  const rows = [
    ['Name', name],
    ['Email', email],
    ['Project type', type || 'Not given'],
    ['Budget', budget || 'Not given'],
  ]
    .map(([k, v]) => `<p><strong>${k}:</strong> ${escape(v)}</p>`)
    .join('');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO || site.email],
      reply_to: email,
      subject: `New project enquiry from ${name}`,
      html: `${rows}<p>${escape(message).replace(/\n/g, '<br>')}</p>`,
      text: `Name: ${name}\nEmail: ${email}\nProject type: ${type}\nBudget: ${budget}\n\n${message}`,
    }),
  });

  if (!res.ok) return Response.json({ fallback: true }, { status: 502 });
  return Response.json({ ok: true });
}
