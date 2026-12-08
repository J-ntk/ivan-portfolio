/** Sends a message to Ivan's Telegram through the site's bot (Bot API sendMessage). */
export const telegramReady = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);

/** Escapes text for Telegram's HTML parse mode. */
export const tgEscape = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

export async function sendTelegram(html: string, extra: Record<string, unknown> = {}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return null;
  const res = await fetch(`${process.env.TELEGRAM_API_BASE ?? 'https://api.telegram.org'}/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: html, parse_mode: 'HTML', disable_web_page_preview: true, ...extra }),
  });
  const json = (await res.json().catch(() => null)) as { ok?: boolean; result?: { message_id: number } } | null;
  return json?.ok ? json.result! : null;
}
