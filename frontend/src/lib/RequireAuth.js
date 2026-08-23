'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';

// Wraps client-side protected pages. Redirects unauthenticated visitors to /login.
export default function RequireAuth({ children }) {
  const { isAuthed, bootstrapping } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!bootstrapping && !isAuthed) router.replace('/login');
  }, [bootstrapping, isAuthed, router]);

  if (bootstrapping || !isAuthed) {
    return (
      <div className="loading-screen">
        <p>Checking your session…</p>
      </div>
    );
  }
  return children;
}
