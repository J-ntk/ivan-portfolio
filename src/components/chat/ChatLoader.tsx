'use client';

import dynamic from 'next/dynamic';

// the chat loads after the page is interactive, so it never slows down the first view
const ChatWidget = dynamic(() => import('./ChatWidget'), { ssr: false });

export default function ChatLoader() {
  return <ChatWidget />;
}
