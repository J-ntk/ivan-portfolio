import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { site } from '@/data/site';

export const ogSize = { width: 1200, height: 630 };

/** The branded share card shown when a link is pasted into Telegram, WhatsApp, LinkedIn and so on. */
export async function ogCard({ title, kicker, accent = '#3d7bff' }: { title: string; kicker: string; accent?: string }) {
  const logo = await readFile(join(process.cwd(), 'public/logo.svg'));
  const logoSrc = `data:image/svg+xml;base64,${logo.toString('base64')}`;
  const host = new URL(site.url).host;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#06070a',
          backgroundImage: `radial-gradient(circle at 78% 22%, ${accent}55, transparent 55%), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)`,
          backgroundSize: '100% 100%, 64px 64px, 64px 64px',
          color: '#eef1f6',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={120} height={84} alt="" />
          <span style={{ fontSize: 34, fontWeight: 600 }}>{site.name}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 30, color: accent, marginBottom: 12 }}>{kicker}</span>
          <span style={{ fontSize: title.length > 18 ? 84 : 120, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
            {title}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: '#8c94a5' }}>
          <span>Websites · Web apps · Mobile apps · Automation</span>
          <span>{host}</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
