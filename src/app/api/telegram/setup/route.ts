import { COMMANDS } from '@/lib/bot';
import { webhookSecret } from '@/lib/chat';

/**
 * Open /api/telegram/setup once after deploying: it tells Telegram to send your bot's
 * messages to this site (so your replies reach the website chat), then sends you a test
 * message to prove the bot can reach you. Safe to open again.
 */
export async function GET(request: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  const text = (lines: string[], status = 200) =>
    new Response(lines.join('\n'), { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  if (!token)
    return text(['TELEGRAM_BOT_TOKEN is missing in Vercel. Add it, redeploy, then open this page again.'], 503);

  const base = process.env.TELEGRAM_API_BASE ?? 'https://api.telegram.org';
  const origin = new URL(request.url).origin;
  const hook = await fetch(`${base}/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: `${origin}/api/telegram`,
      secret_token: webhookSecret(),
      allowed_updates: ['message', 'callback_query'],
    }),
  })
    .then((r) => r.json())
    .catch(() => null);
  if (!hook?.ok) return text([`Telegram refused the bot token: ${hook?.description ?? 'no answer'}`], 502);

  // the bot's menu button: /clients, /leads, /find...
  const menu = await fetch(`${base}/bot${token}/setMyCommands`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ commands: COMMANDS }),
  })
    .then((r) => r.json())
    .catch(() => null);

  const lines = [
    `1. Done: Telegram now delivers your replies and button taps to ${origin}`,
    menu?.ok ? '   Done: the bot menu now lists /clients, /leads, /find, /stats, /away, /online, /auto.' : '   The bot menu could not be set, but commands still work when typed.',
  ];
  if (!chatId) {
    lines.push('2. TELEGRAM_CHAT_ID is missing in Vercel. Message your bot, it will tell you your chat ID.');
    return text(lines, 503);
  }
  const test = await fetch(`${base}/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: '✅ Your website is connected. Contact form and chat messages will arrive here. Tap Menu or type /help to see the commands.',
    }),
  })
    .then((r) => r.json())
    .catch(() => null);
  if (test?.ok) {
    lines.push('2. Done: a test message was sent to your Telegram. Check your bot chat.');
  } else {
    lines.push(
      `2. The bot could not message you: ${test?.description ?? 'no answer'}.`,
      '   Open your bot in Telegram and press Start, then reload this page.',
      '   If it still fails, send the bot any message: it will reply with your correct chat ID for TELEGRAM_CHAT_ID.',
    );
  }
  return text(lines, test?.ok ? 200 : 502);
}
