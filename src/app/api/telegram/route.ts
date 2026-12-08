import { addMessage, clientLabel, KEEP, LAST_CHAT, linkTelegram, tgKey, webhookSecret } from '@/lib/chat';
import { redis, redisReady } from '@/lib/redis';
import { sendTelegram, tgEscape } from '@/lib/telegram';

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

  if (msg.text?.startsWith('/start')) {
    await sendTelegram(
      '👋 Your website chat is connected. Visitor messages arrive here.\nJust type to answer the latest client, or swipe left on an older message to answer that client.',
    );
    return Response.json({ ok: true });
  }
  if (!msg.text) {
    await sendTelegram('⚠️ Only text replies reach the website chat.');
    return Response.json({ ok: true });
  }

  // swiped reply: answer that client. Plain message: answer whoever wrote last.
  let chatId: string | null = null;
  if (msg.reply_to_message) {
    [chatId] = await redis<string | null>(['GET', tgKey(msg.reply_to_message.message_id)]);
    if (!chatId) {
      await sendTelegram('⚠️ That message isn’t from a website chat (contact-form messages are answered by email).');
      return Response.json({ ok: true });
    }
  } else {
    [chatId] = await redis<string | null>(['GET', LAST_CHAT]);
    if (!chatId) {
      await sendTelegram('No website chats yet. Visitor messages will appear here.');
      return Response.json({ ok: true });
    }
  }

  await addMessage(chatId, { role: 'ivan', text: msg.text.slice(0, 2000), at: Date.now() });
  await linkTelegram(msg.message_id, chatId); // replying to your own reply also works

  // say who it went to, only when that changes, so the chat stays quiet
  const [prev] = await redis<string | null>(['GET', 'last:answered'], ['SET', 'last:answered', chatId, 'EX', KEEP]);
  if (prev !== chatId) {
    const who = await clientLabel(chatId);
    await sendTelegram(`↪️ Sent to ${tgEscape(who.title)} ${tgEscape(who.tag)}`);
  }
  return Response.json({ ok: true });
}
