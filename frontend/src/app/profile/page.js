'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { initials } from '@/lib/format';
import RequireAuth from '@/lib/RequireAuth';

export default function ProfilePage() {
  return (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  );
}

function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    bio: '',
    city: '',
    experienceYears: 0,
    languages: '',
    specialties: '',
  });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm({
      name: user.name || '',
      phone: user.phone || '',
      bio: user.bio || '',
      city: user.city || '',
      experienceYears: user.experienceYears || 0,
      languages: (user.languages || []).join(', '),
      specialties: (user.specialties || []).join(', '),
    });
  }, [user]);

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMsg('');
    setErr('');
    setSaving(true);
    try {
      const payload = { name: form.name };
      if (form.phone) payload.phone = form.phone;
      if (form.bio) payload.bio = form.bio;
      if (form.city) payload.city = form.city;
      if (form.experienceYears)
        payload.experienceYears = Number(form.experienceYears);
      if (form.languages)
        payload.languages = form.languages
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      if (form.specialties)
        payload.specialties = form.specialties
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      await updateProfile(payload);
      setMsg('Profile updated.');
    } catch (e2) {
      setErr(e2.message);
    } finally {
      setSaving(false);
    }
  }

  if (!user) return null;

  return (
    <div className="page">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>Your profile</h1>
            <p>Manage your account details and guide info.</p>
          </div>
        </div>

        <div className="profile-grid">
          <div className="form-card" style={{ textAlign: 'center' }}>
            <div className="avatar" style={{ margin: '0 auto 12px' }}>
              {initials(user.name)}
            </div>
            <h2 style={{ fontSize: '1.2rem' }}>{user.name}</h2>
            <p style={{ color: 'var(--muted)' }}>{user.email}</p>
            <p style={{ marginTop: 8 }}>
              <span className="status-pill confirmed">{user.role}</span>
            </p>

            {user.role !== 'guide' && (
              <Link
                href="/register-guide"
                className="btn-primary"
                style={{ display: 'inline-block', marginTop: 16 }}
              >
                Become a guide
              </Link>
            )}

            <button
              className="btn-link"
              style={{ display: 'block', margin: '24px auto 0' }}
              onClick={logout}
            >
              Logout
            </button>
          </div>

          <div className="form-card">
            <h2>Edit profile</h2>
            {msg && <div className="alert alert-success">{msg}</div>}
            {err && <div className="alert alert-error">{err}</div>}

            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <div>
                  <label>Name</label>
                  <input
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    minLength={2}
                    required
                  />
                </div>
                <div>
                  <label>Phone</label>
                  <input
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    placeholder="9876543210"
                  />
                </div>
                <div>
                  <label>City</label>
                  <input
                    value={form.city}
                    onChange={(e) => update('city', e.target.value)}
                    placeholder="Jaipur"
                  />
                </div>
                <div>
                  <label>Years of experience</label>
                  <input
                    type="number"
                    min={0}
                    max={80}
                    value={form.experienceYears}
                    onChange={(e) => update('experienceYears', e.target.value)}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label>Languages</label>
                  <input
                    value={form.languages}
                    onChange={(e) => update('languages', e.target.value)}
                    placeholder="Hindi, English"
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label>Specialties</label>
                  <input
                    value={form.specialties}
                    onChange={(e) => update('specialties', e.target.value)}
                    placeholder="Heritage, Food"
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label>Bio</label>
                  <textarea
                    rows={4}
                    value={form.bio}
                    onChange={(e) => update('bio', e.target.value)}
                    maxLength={1000}
                  />
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
