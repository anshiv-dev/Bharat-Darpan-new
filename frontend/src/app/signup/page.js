'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/AuthContext';

export default function SignupPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
      };
      if (form.phone) payload.phone = form.phone;
      await register(payload);
      router.push('/');
    } catch (err) {
      setError(err.message || 'Sign up failed');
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
          <h2>Create your account</h2>

          {error && <div className="alert alert-error">{error}</div>}

          <label htmlFor="name">Full Name</label>
          <input
            id="name"
            type="text"
            placeholder="e.g. John Doe"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            minLength={2}
            required
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            placeholder="user@example.com"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="phone">Phone (optional)</label>
          <input
            id="phone"
            type="tel"
            placeholder="9876543210"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            autoComplete="tel"
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            minLength={6}
            autoComplete="new-password"
            required
          />

          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating account…' : 'SIGN UP'}
          </button>

          <p className="swap">
            Already have an account? <Link href="/login">Login here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
