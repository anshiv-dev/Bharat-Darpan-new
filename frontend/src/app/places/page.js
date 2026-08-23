'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listPlaces } from '@/lib/api';

const CATEGORIES = [
  'beach',
  'mountain',
  'heritage',
  'adventure',
  'pilgrimage',
  'wildlife',
  'desert',
  'city',
  'island',
  'other',
];

export default function PlacesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    city: '',
    minRating: '',
  });

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await listPlaces({
        q: filters.q || undefined,
        category: filters.category || undefined,
        city: filters.city || undefined,
        minRating: filters.minRating || undefined,
        limit: 30,
      });
      setItems(res.items || res.places || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onSubmit(e) {
    e.preventDefault();
    load();
  }

  return (
    <div className="page">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>Explore destinations</h1>
            <p>Discover places across India — filter by city, category or rating.</p>
          </div>
        </div>

        <form className="form-card" onSubmit={onSubmit} style={{ marginBottom: 24 }}>
          <div className="form-grid">
            <div>
              <label>Search</label>
              <input
                placeholder="Taj Mahal, Goa beaches…"
                value={filters.q}
                onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              />
            </div>
            <div>
              <label>City</label>
              <input
                placeholder="Jaipur"
                value={filters.city}
                onChange={(e) => setFilters({ ...filters, city: e.target.value })}
              />
            </div>
            <div>
              <label>Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              >
                <option value="">Any</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label>Min rating</label>
              <select
                value={filters.minRating}
                onChange={(e) =>
                  setFilters({ ...filters, minRating: e.target.value })
                }
              >
                <option value="">Any</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="4.5">4.5+</option>
              </select>
            </div>
          </div>
          <div className="form-actions">
            <button className="btn-primary" type="submit" disabled={loading}>
              {loading ? 'Searching…' : 'Apply filters'}
            </button>
            <button
              type="button"
              className="btn-link"
              onClick={() => {
                setFilters({ q: '', category: '', city: '', minRating: '' });
                setTimeout(load, 0);
              }}
            >
              Reset
            </button>
          </div>
        </form>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <div className="empty-state">Loading places…</div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            No places match your filters. The backend may not have any places yet —
            create one from the admin dashboard or seed some sample data.
          </div>
        ) : (
          <div className="place-grid">
            {items.map((p) => (
              <Link
                key={p._id}
                href={`/places/${p.slug || p._id}`}
                className="place-card"
              >
                <div
                  className="cover"
                  style={{
                    backgroundImage: `url(${
                      p.coverImage || p.images?.[0] || placeholder(p.name)
                    })`,
                  }}
                />
                <div className="body">
                  <h3>{p.name}</h3>
                  <div className="meta">
                    {p.city && <span>📍 {p.city}</span>}
                    <span className="rating">★ {p.averageRating?.toFixed(1) || '—'}</span>
                  </div>
                  {p.summary && <p className="summary">{p.summary}</p>}
                  <div className="chip-row">
                    {p.category && <span className="tag">{p.category}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function placeholder(name = 'India') {
  return `https://placehold.co/600x400/0A2947/F3E4C9?text=${encodeURIComponent(name)}`;
}
