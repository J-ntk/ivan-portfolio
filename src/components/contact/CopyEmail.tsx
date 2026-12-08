'use client';

import { useState } from 'react';

export default function CopyEmail({ email }: { email: string }) {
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
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}
