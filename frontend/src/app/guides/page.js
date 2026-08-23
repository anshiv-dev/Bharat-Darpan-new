'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listGuides } from '@/lib/api';

export default function GuidesPage() {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ city: '', language: '' });

  async function load() {
    setLoading(true);
    try {
      const res = await listGuides({
        city: filters.city || undefined,
        language: filters.language || undefined,
        limit: 30,
      });
      setGuides(res.items || res.guides || []);
    } catch {
      setGuides([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>Verified local guides</h1>
            <p>Hand-picked guides who completed identity verification via DigiLocker.</p>
          </div>
          <Link href="/register-guide" className="btn-primary">
            Become a guide
          </Link>
        </div>

        <form
          className="form-card"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
          style={{ marginBottom: 24 }}
        >
          <div className="form-grid">
            <div>
              <label>City</label>
              <input
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                placeholder="Jaipur"
              />
            </div>
            <div>
              <label>Language</label>
              <input
                value={filters.language}
                onChange={(e) => setFilters({ ...filters, language: e.target.value })}
                placeholder="Hindi, English…"
              />
            </div>
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Searching…' : 'Filter'}
            </button>
          </div>
        </form>

        {loading ? (
          <div className="empty-state">Loading guides…</div>
        ) : guides.length === 0 ? (
          <div className="empty-state">
            No guides found. Once a tourist completes DigiLocker verification they
            appear here.
          </div>
        ) : (
          <div className="place-grid">
            {guides.map((g) => (
              <div key={g._id} className="place-card">
                <div
                  className="cover"
                  style={{
                    backgroundImage: `url(${
                      g.avatarUrl ||
                      `https://placehold.co/600x400/0A2947/F3E4C9?text=${encodeURIComponent(
                        g.name?.[0] || 'G'
                      )}`
                    })`,
                  }}
                />
                <div className="body">
                  <h3>{g.name}</h3>
                  <div className="meta">
                    {g.city && <span>📍 {g.city}</span>}
                    {g.experienceYears !== undefined && (
                      <span>· {g.experienceYears} yrs</span>
                    )}
                  </div>
                  {g.languages?.length > 0 && (
                    <div className="chip-row">
                      {g.languages.map((l) => (
                        <span className="tag" key={l}>
                          {l}
                        </span>
                      ))}
                    </div>
                  )}
                  {g.bio && <p className="summary">{g.bio}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
