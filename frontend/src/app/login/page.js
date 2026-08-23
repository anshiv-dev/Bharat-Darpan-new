'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password });
      router.push('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-side">
          <h1>Experience the Incredible Bharat</h1>
          <p>— We plan, you enjoy! —</p>
          <img src="/image.png" alt="Traveler" />
          <p className="tagline">Travel smarter, explore deeper!</p>
        </div>

        <form className="auth-form" onSubmit={onSubmit}>
          <h2>Login to Continue</h2>

          {error && <div className="alert alert-error">{error}</div>}

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="user@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />

          <button type="submit" disabled={submitting}>
            {submitting ? 'Signing in…' : 'SIGN IN'}
          </button>

          <p className="swap">
            Don&apos;t have an account? <Link href="/signup">Sign Up Here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
