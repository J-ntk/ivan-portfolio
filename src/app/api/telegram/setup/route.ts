import { webhookSecret } from '@/lib/chat';

/**
 * Open /api/telegram/setup once after deploying: it tells Telegram to send your bot's
 * messages to this site, so your replies reach the website chat. Safe to open again.
 */
export async function GET(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return new Response('Add TELEGRAM_BOT_TOKEN in Vercel first, then redeploy.', { status: 503 });
  const origin = new URL(request.url).origin;
  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: `${origin}/api/telegram`, secret_token: webhookSecret(), allowed_updates: ['message'] }),
  });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; description?: string };
  return new Response(
    json.ok
      ? `Done. Telegram will now deliver your replies to ${origin}. You can close this page.`
      : `Telegram said: ${json.description ?? 'unknown error'}`,
    { status: json.ok ? 200 : 502, headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
}
