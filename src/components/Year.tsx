'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** Current year, read in the browser so the static page never goes stale. */
export default function Year() {
  const year = useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => 2026);
  return <>{year}</>;
}
