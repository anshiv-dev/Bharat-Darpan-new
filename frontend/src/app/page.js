'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Modal from '@/components/Modal';
import { cities, cityName, placeImages } from '@/lib/cities';
import { listPlaces, listGuides } from '@/lib/api';

export default function HomePage() {
  const [city, setCity] = useState('');
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState(null);
  const [openModal, setOpenModal] = useState(null); // 'guide' | 'hotel' | 'food' | 'package' | 'guide-form'
  const [coupon, setCoupon] = useState('');
  const [guides, setGuides] = useState([]);
  const [guidesLoading, setGuidesLoading] = useState(false);

  const attractions = city ? placeImages[city] || [] : [];
  const currentCity = cityName(city);

  useEffect(() => {
    if (openModal === 'guide' && guides.length === 0) {
      setGuidesLoading(true);
      listGuides({ limit: 8 })
        .then((res) => setGuides(res.items || res.guides || []))
        .catch(() => setGuides([]))
        .finally(() => setGuidesLoading(false));
    }
  }, [openModal, guides.length]);

  async function runSearch(e) {
    e?.preventDefault?.();
    if (!search.trim()) return;
    setSearching(true);
    try {
      const res = await listPlaces({ q: search.trim(), limit: 12 });
      setSearchResults(res.items || res.places || []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  function reset() {
    setCity('');
    setSearch('');
    setSearchResults(null);
  }

  function generateCoupon() {
    const code = Math.floor(100000 + Math.random() * 900000);
    setCoupon(String(code));
  }

  return (
    <>
      {/* Hero */}
      <section className="hero">
        <h1>Where do you want to go?</h1>
        <p>
          Select a city to discover its iconic attractions and exclusive services, or
          search any destination across Incredible India.
        </p>

        <form className="hero-search" onSubmit={runSearch}>
          <input
            type="search"
            placeholder="Search Taj Mahal, beaches, hill stations…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search places"
          />
          <button type="submit" disabled={searching}>
            {searching ? 'Searching…' : 'Search'}
          </button>
        </form>
      </section>

      {/* Welcome */}
      <section className="welcome-section">
        <div className="welcome-text">
          <h2>Welcome to the Heart of Heritage</h2>
          <p>
            India is not just a destination — it&apos;s a profound experience. Immerse
            yourself in a tapestry of rich cultures, vibrant traditions, and breathtaking
            landscapes that will stay with you forever.
          </p>
        </div>
      </section>

      {/* Search results */}
      {searchResults !== null && (
        <section className="page">
          <div className="container">
            <div className="section-header">
              <div>
                <h1>Results for &ldquo;{search}&rdquo;</h1>
                <p>{searchResults.length} places found</p>
              </div>
              <button className="btn-link" onClick={() => setSearchResults(null)}>
                Clear search
              </button>
            </div>
            {searchResults.length === 0 ? (
              <div className="empty-state">
                No places match your search yet. Try a different city or landmark.
              </div>
            ) : (
              <div className="place-grid">
                {searchResults.map((p) => (
                  <Link
                    key={p._id || p.slug}
                    href={`/places/${p.slug || p._id}`}
                    className="place-card"
                  >
                    <div
                      className="cover"
                      style={{
                        backgroundImage: `url(${
                          p.coverImage || p.images?.[0] || placeholderFor(p)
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
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Cities */}
      {!searchResults && !city && (
        <section className="page">
          <div className="container">
            <div className="section-header">
              <div>
                <h1>Pick your destination</h1>
                <p>Handpicked cities across India — choose one to dive in.</p>
              </div>
            </div>
            <div className="city-grid">
              {cities.map((c) => (
                <button
                  key={c.key}
                  className="city-card"
                  onClick={() => setCity(c.key)}
                  type="button"
                >
                  <h3>{c.name}</h3>
                  <p>{c.tag}</p>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Attractions */}
      {!searchResults && city && (
        <section className="page">
          <div className="container">
            <button className="btn-link" onClick={reset}>
              ← Back to cities
            </button>
            <div className="section-header" style={{ marginTop: 18 }}>
              <h1>Attractions in {currentCity}</h1>
              <p>Click an attraction to explore services.</p>
            </div>
            <div className="place-grid">
              {attractions.map((a) => (
                <div className="place-card" key={a.name}>
                  <div className="cover" style={{ backgroundImage: `url(${a.img})` }} />
                  <div className="body">
                    <h3>{a.name}</h3>
                    <p className="summary">Discover {a.name} — history, food and guides.</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Services */}
            <div style={{ marginTop: 60 }}>
              <h2 style={{ textAlign: 'center', fontSize: '2rem' }}>
                Explore {currentCity}
              </h2>
              <p
                style={{ textAlign: 'center', color: 'var(--muted)', marginBottom: 24 }}
              >
                Choose a service to enhance your experience.
              </p>

              <div className="services-grid">
                <button
                  className="service-card"
                  onClick={() => setOpenModal('guide')}
                  type="button"
                >
                  <div className="service-icon">
                    <i className="fas fa-user-tie" />
                  </div>
                  <h3>Book a Guide</h3>
                  <p>Hire certified, authentic local guides.</p>
                </button>

                <button
                  className="service-card"
                  onClick={() => setOpenModal('hotel')}
                  type="button"
                >
                  <div className="service-icon">
                    <i className="fas fa-hotel" />
                  </div>
                  <h3>Book a Hotel</h3>
                  <p>Stay near the attraction.</p>
                </button>

                <button
                  className="service-card"
                  onClick={() => setOpenModal('food')}
                  type="button"
                >
                  <div className="service-icon">
                    <i className="fas fa-utensils" />
                  </div>
                  <h3>Local Zayaka</h3>
                  <p>Flat 25% OFF at famous local corners.</p>
                </button>

                <button
                  className="service-card"
                  onClick={() => setOpenModal('package')}
                  type="button"
                >
                  <div className="service-icon">
                    <i className="fas fa-suitcase-rolling" />
                  </div>
                  <h3>Tourism Packages</h3>
                  <p>Stay, food and guide — bundled.</p>
                </button>

                <Link
                  href="/register-guide"
                  className="service-card"
                  style={{ textDecoration: 'none' }}
                >
                  <div className="service-icon">
                    <i className="fas fa-id-badge" />
                  </div>
                  <h3>Register as a Guide</h3>
                  <p>Become a verified local guide.</p>
                </Link>

                <Link
                  href="/places"
                  className="service-card"
                  style={{ textDecoration: 'none' }}
                >
                  <div className="service-icon">
                    <i className="fas fa-map-marked-alt" />
                  </div>
                  <h3>About the Place</h3>
                  <p>History, culture and hidden gems.</p>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Modals */}
      {openModal === 'guide' && (
        <Modal title="Verified Local Guides" onClose={() => setOpenModal(null)}>
          {guidesLoading ? (
            <p>Loading guides…</p>
          ) : guides.length === 0 ? (
            <p>No guides listed yet. Check back soon.</p>
          ) : (
            <div>
              {guides.map((g) => (
                <div className="booking-card" key={g._id}>
                  <div className="left">
                    <h3>{g.name}</h3>
                    <p>
                      {[g.city, g.languages?.join(', ')].filter(Boolean).join(' · ')}
                    </p>
                    {g.bio && <p>{g.bio}</p>}
                  </div>
                  <Link href={`/guides/${g._id}`} className="btn-primary">
                    View
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {openModal === 'hotel' && (
        <Modal title="Nearby Hotels" onClose={() => setOpenModal(null)}>
          <p style={{ marginBottom: 12, color: 'var(--muted)' }}>
            Coming soon — we&apos;re integrating partner hotels.
          </p>
          <div className="booking-card">
            <div className="left">
              <h3>The Heritage Stay</h3>
              <p>Top-rated on Google Maps · ★ 4.7</p>
            </div>
            <button className="btn-primary" type="button">
              Pay &amp; Book
            </button>
          </div>
          <div className="booking-card">
            <div className="left">
              <h3>Comfort Inn</h3>
              <p>Google Maps · ★ 4.3</p>
            </div>
            <button className="btn-primary" type="button">
              Pay &amp; Book
            </button>
          </div>
        </Modal>
      )}

      {openModal === 'food' && (
        <Modal title="Local Zayaka" onClose={() => setOpenModal(null)}>
          <p style={{ color: 'var(--muted)' }}>
            Show this code at our listed local food corners to get <strong>Flat 25% OFF</strong>
            on your bill!
          </p>
          <button
            className="btn-dark"
            type="button"
            onClick={generateCoupon}
            style={{ marginTop: 18 }}
          >
            Generate My Coupon
          </button>
          {coupon && <div className="coupon-display">{coupon}</div>}
        </Modal>
      )}

      {openModal === 'package' && (
        <Modal title="All-Inclusive Packages" onClose={() => setOpenModal(null)}>
          <div className="package-card silver">
            <div>
              <h3>Silver</h3>
              <p style={{ color: 'var(--muted)' }}>3-Star Stay, Standard Guide, Local Zayaka</p>
            </div>
            <button className="btn-primary">Buy Now</button>
          </div>
          <div className="package-card gold">
            <div>
              <h3>Gold</h3>
              <p style={{ color: 'var(--muted)' }}>4-Star Stay, Premium Guide, 2 Meals/Day</p>
            </div>
            <button className="btn-primary">Buy Now</button>
          </div>
          <div className="package-card platinum">
            <div>
              <h3>Platinum</h3>
              <p style={{ color: 'var(--muted)' }}>5-Star Stay, Elite Guide, All Meals</p>
            </div>
            <button className="btn-primary">Buy Now</button>
          </div>
        </Modal>
      )}
    </>
  );
}

function placeholderFor(place) {
  // Soft gradient placeholder when no image is present.
  return `https://placehold.co/600x400/0A2947/F3E4C9?text=${encodeURIComponent(
    place.name || 'India'
  )}`;
}
