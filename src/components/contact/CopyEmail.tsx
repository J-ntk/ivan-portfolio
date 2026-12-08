'use client';

import { useState } from 'react';
import { useT } from '@/i18n/prefs';

export default function CopyEmail({ email }: { email: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          setCopied(false);
        }
      }}
      className="glass press min-h-11 rounded-full px-4 text-sm text-muted hover:text-ink"
    >
      {copied ? t.contact.copied : t.contact.copy}
    </button>
  );
}
