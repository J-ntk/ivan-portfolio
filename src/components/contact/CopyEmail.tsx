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
      className="min-h-11 rounded-lg border border-line-2 px-3 text-sm text-muted transition-colors hover:border-ink hover:text-ink"
    >
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}
