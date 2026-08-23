'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

export default function Navbar() {
  const { user, isAuthed, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const onAuthPages = pathname === '/login' || pathname === '/signup';

  return (
    <header className="navbar">
      <Link href="/" className="logo">
        experience
        <br />
        incredible india
      </Link>

      <nav className="nav-actions">
        <Link href="/places" className="btn-ghost">
          Explore
        </Link>
        <Link href="/guides" className="btn-ghost">
          Guides
        </Link>

        {!onAuthPages && isAuthed && (
          <Link href="/bookings" className="btn-ghost">
            My Bookings
          </Link>
        )}

        {isAuthed ? (
          <>
            <Link href="/profile" className="btn-ghost" title={user?.name}>
              {user?.name?.split(' ')[0] || 'Profile'}
            </Link>
            <button
              className="btn-primary"
              onClick={() => {
                logout();
                router.push('/');
              }}
            >
              Logout
            </button>
          </>
        ) : (
          !onAuthPages && (
            <Link href="/login" className="btn-primary">
              Login
            </Link>
          )
        )}
      </nav>
    </header>
  );
}
