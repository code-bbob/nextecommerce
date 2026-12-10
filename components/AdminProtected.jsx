'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

const AdminUserContext = createContext(null);

// The signed-in staff member ({ name, email, is_staff, is_superuser }), inside the admin area
export const useAdminUser = () => useContext(AdminUserContext);

export function AdminProtected({ children }) {
  const parentUser = useContext(AdminUserContext);
  // Already checked by an outer guard (the admin layout): don't ask the server again
  if (parentUser) return children;
  return <Guard>{children}</Guard>;
}

function Guard({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const token = Cookies.get('accessToken');
        if (!token) {
          router.push('/auth/login');
          return;
        }
        // Verify the user is staff with the users/me endpoint
        const response = await fetch(`${API_BASE_URL}api/auth/me/`, {
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        });
        if (!response.ok) {
          router.push('/auth/login');
          return;
        }
        const data = await response.json();
        if (!data.is_staff && !data.is_superuser) {
          router.push('/admin/unauthorized');
          return;
        }
        if (live) setUser(data);
      } catch (error) {
        console.error('Auth check failed:', error);
        router.push('/auth/login');
      }
    })();
    return () => {
      live = false;
    };
  }, [router]);

  if (!user) {
    return (
      <div className="min-h-screen bg-dt-paper flex items-center justify-center" role="status">
        <span className="w-6 h-6 rounded-full border-2 border-dt-paper3 border-t-dt-ink animate-spin motion-reduce:animate-none" aria-hidden="true" />
        <span className="sr-only">Checking your access…</span>
      </div>
    );
  }

  return <AdminUserContext.Provider value={user}>{children}</AdminUserContext.Provider>;
}
