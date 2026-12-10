'use client';

import { useEffect } from 'react';

// Counts one visit per page load. Sent when the browser is idle, as a beacon, so it never competes with the page.
const VisitCounter = () => {
  useEffect(() => {
    const base = (process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000/').replace(/\/?$/, '/');
    const url = `${base}shop/api/visits/`;
    const send = () => {
      if (navigator.sendBeacon?.(url)) return;
      fetch(url, { method: 'POST', keepalive: true }).catch(() => {});
    };
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(send, { timeout: 5000 });
      return () => cancelIdleCallback(id);
    }
    const t = setTimeout(send, 2000);
    return () => clearTimeout(t);
  }, []);

  return null;
};

export default VisitCounter;
