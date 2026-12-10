'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { getSummary } from '@/utils/adminOrdersApi';

const AdminLayoutContext = createContext(undefined);
const POLL_MS = 30_000;

// Shared across the admin area: the order counts behind the sidebar badge and the dashboard,
// refreshed every 30 seconds, with a toast when a new order comes in.
export function AdminLayoutProvider({ children }) {
  const [summary, setSummary] = useState(null);
  const [checkedAt, setCheckedAt] = useState(null);
  const latestSeen = useRef(null);

  const refreshSummary = useCallback(async () => {
    try {
      const s = await getSummary();
      const latest = s.latest_created_at ? new Date(s.latest_created_at).getTime() : 0;
      if (latestSeen.current !== null && latest > latestSeen.current) {
        toast(`New order received · ${s.counts.new} waiting to confirm`, { icon: '🛒', duration: 6000 });
      }
      latestSeen.current = Math.max(latestSeen.current || 0, latest);
      setSummary(s);
      setCheckedAt(Date.now());
      return s;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    refreshSummary();
    const id = window.setInterval(() => document.visibilityState === 'visible' && refreshSummary(), POLL_MS);
    const onVisible = () => document.visibilityState === 'visible' && refreshSummary();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [refreshSummary]);

  // "(3) Orders" in the tab, so new orders are visible from another tab
  const newCount = summary?.counts?.new || 0;
  useEffect(() => {
    const base = document.title.replace(/^\(\d+\)\s*/, '');
    document.title = newCount ? `(${newCount}) ${base}` : base;
  }, [newCount]);

  return (
    <AdminLayoutContext.Provider value={{ summary, checkedAt, refreshSummary }}>
      {children}
    </AdminLayoutContext.Provider>
  );
}

export function useAdminLayout() {
  const context = useContext(AdminLayoutContext);
  if (context === undefined) {
    throw new Error('useAdminLayout must be used within AdminLayoutProvider');
  }
  return context;
}
