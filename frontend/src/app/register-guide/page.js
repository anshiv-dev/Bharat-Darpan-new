'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { verifyGuide } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import RequireAuth from '@/lib/RequireAuth';

export default function RegisterGuidePage() {
  return (
    <RequireAuth>
      <RegisterGuideForm />
    </RequireAuth>
  );
}

function RegisterGuideForm() {
  const router = useRouter();
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({
    documentType: 'aadhaar',
    documentId: '',
    fullName: user?.name || '',
    phone: user?.phone || '',
    languages: '',
    city: user?.city || '',
    experienceYears: 0,
    specialties: '',
    bio: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function update(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const payload = {
        documentType: form.documentType,
        documentId: form.documentId.trim(),
      };
      if (form.fullName) payload.fullName = form.fullName;
      if (form.phone) payload.phone = form.phone;
      if (form.languages)
        payload.languages = form.languages
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      if (form.city) payload.city = form.city;
      if (form.experienceYears !== '' && form.experienceYears !== null)
        payload.experienceYears = Number(form.experienceYears);
      if (form.specialties)
        payload.specialties = form.specialties
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      if (form.bio) payload.bio = form.bio;

      const res = await verifyGuide(payload);
      setSuccess(res.message || 'You are now a verified guide!');
      await updateProfile({});
      setTimeout(() => router.push('/guides'), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-tight">
      <div className="form-card">
        <h1>Register as a guide</h1>
        <p className="lead">
          Verify your identity via DigiLocker. We&apos;ll mark you as a verified local guide
          and surface you to travellers exploring your city.
        </p>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={onSubmit}>
          <div className="form-grid">
            <div>
              <label>Document type</label>
              <select
                value={form.documentType}
                onChange={(e) => update('documentType', e.target.value)}
              >
                <option value="aadhaar">Aadhaar</option>
                <option value="pan">PAN</option>
                <option value="driving_license">Driving licence</option>
              </select>
            </div>
            <div>
              <label>Document ID</label>
              <input
                value={form.documentId}
                onChange={(e) => update('documentId', e.target.value)}
                placeholder="1234 5678 9012"
                required
                minLength={4}
                maxLength={40}
              />
            </div>
            <div>
              <label>Full name</label>
              <input
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                placeholder="As on document"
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
              <label>Languages (comma separated)</label>
              <input
                value={form.languages}
                onChange={(e) => update('languages', e.target.value)}
                placeholder="Hindi, English, Punjabi"
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label>Specialties (comma separated)</label>
              <input
                value={form.specialties}
                onChange={(e) => update('specialties', e.target.value)}
                placeholder="History, Food, Photography"
              />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label>About you</label>
              <textarea
                rows={4}
                value={form.bio}
                onChange={(e) => update('bio', e.target.value)}
                placeholder="Tell travellers about your guiding style…"
                maxLength={1000}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Verifying…' : 'Verify & register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
