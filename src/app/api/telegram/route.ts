import { addMessage, linkTelegram, tgKey, webhookSecret } from '@/lib/chat';
import { redis, redisReady } from '@/lib/redis';
import { sendTelegram } from '@/lib/telegram';

async function replyTo(chatId: number, text: string) {
  const base = process.env.TELEGRAM_API_BASE ?? 'https://api.telegram.org';
  await fetch(`${base}/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  }).catch(() => null);
}

type Update = {
  message?: {
    message_id: number;
    text?: string;
    chat: { id: number };
    reply_to_message?: { message_id: number };
  };
};

/**
 * Telegram calls this for every message sent to the bot. When Ivan replies to a chat
 * message, the reply is saved to that visitor's conversation and shows up on the site.
 */
export async function POST(request: Request) {
  if (request.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret()) {
    return new Response('Forbidden', { status: 403 });
  }
  const update = (await request.json().catch(() => ({}))) as Update;
  const msg = update.message;
  if (!msg) return Response.json({ ok: true });

  // only Ivan's own chat with the bot counts; anyone else gets their chat ID, which
  // also helps if TELEGRAM_CHAT_ID was set to the wrong number
  if (String(msg.chat.id) !== String(process.env.TELEGRAM_CHAT_ID ?? '').trim()) {
    await replyTo(
      msg.chat.id,
      `This bot is private. Your chat ID is ${msg.chat.id}. If you own this website, put that number in TELEGRAM_CHAT_ID in Vercel and redeploy.`,
    );
    return Response.json({ ok: true });
  }
  if (!redisReady()) {
    await sendTelegram(
      '⚠️ Telegram is connected, but the chat database is missing. Add the Upstash keys in Vercel and redeploy.',
    );
    return Response.json({ ok: true });
  }

  if (!msg.reply_to_message) {
    if (msg.text?.startsWith('/start')) {
      await sendTelegram('👋 Your website chat is connected. Visitor messages arrive here. Reply to one to answer.');
    } else {
      await sendTelegram('↩️ To answer a visitor, swipe left on their message and reply to it.');
    }
    return Response.json({ ok: true });
  }

  const [chatId] = await redis<string | null>(['GET', tgKey(msg.reply_to_message.message_id)]);
  if (!chatId) {
    await sendTelegram(
      '⚠️ I couldn’t match this reply to a website chat. Contact-form messages can’t be answered here: reply by email instead.',
    );
    return Response.json({ ok: true });
  }
  if (!msg.text) {
    await sendTelegram('⚠️ Only text replies reach the website chat.');
    return Response.json({ ok: true });
  }
  await addMessage(chatId, { role: 'ivan', text: msg.text.slice(0, 2000), at: Date.now() });
  // replying to your own reply also works
  await linkTelegram(msg.message_id, chatId);
  return Response.json({ ok: true });
}
