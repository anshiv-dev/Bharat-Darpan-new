'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  getPlace,
  listReviews,
  upsertReview,
} from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { formatDate, toDateInputValue } from '@/lib/format';
import RequireAuth from '@/lib/RequireAuth';

export default function PlaceDetailPage() {
  return (
    <RequireAuth>
      <PlaceDetail />
    </RequireAuth>
  );
}

function PlaceDetail() {
  const { slug } = useParams();
  const router = useRouter();
  const { isAuthed, user } = useAuth();
  const [place, setPlace] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingForm, setBookingForm] = useState({
    date: '',
    numberOfPeople: 1,
    totalAmount: 0,
    contactPhone: '',
    specialRequests: '',
  });
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingErr, setBookingErr] = useState('');
  const [bookingBusy, setBookingBusy] = useState(false);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewErr, setReviewErr] = useState('');

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const res = await getPlace(slug);
      setPlace(res.place);
      setReviews(res.reviews || []);
      if (res.place?.entryFee) {
        setBookingForm((f) => ({
          ...f,
          totalAmount: res.place.entryFee * (f.numberOfPeople || 1),
        }));
      }
      const reviewRes = await listReviews(res.place._id).catch(() => ({ reviews: [] }));
      if (Array.isArray(reviewRes.reviews)) setReviews(reviewRes.reviews);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (slug) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  function updateBooking(k, v) {
    const next = { ...bookingForm, [k]: v };
    if ((k === 'numberOfPeople' || k === 'totalAmount') && place?.entryFee) {
      // Keep totalAmount in sync with entry fee × people unless user typed manually.
      next.totalAmount = place.entryFee * Number(next.numberOfPeople || 1);
    }
    setBookingForm(next);
  }

  async function submitBooking(e) {
    e.preventDefault();
    setBookingMsg('');
    setBookingErr('');
    if (!bookingForm.date) {
      setBookingErr('Pick a date for your visit.');
      return;
    }
    setBookingBusy(true);
    try {
      const payload = {
        placeId: place._id,
        date: new Date(bookingForm.date).toISOString(),
        numberOfPeople: Number(bookingForm.numberOfPeople),
      };
      if (bookingForm.contactPhone) payload.contactPhone = bookingForm.contactPhone;
      if (bookingForm.specialRequests) payload.specialRequests = bookingForm.specialRequests;
      if (bookingForm.totalAmount) payload.totalAmount = Number(bookingForm.totalAmount);
      const { createBooking } = await import('@/lib/api');
      await createBooking(payload);
      setBookingMsg('Booking confirmed! View it under My Bookings.');
      setTimeout(() => router.push('/bookings'), 800);
    } catch (err) {
      setBookingErr(err.message);
    } finally {
      setBookingBusy(false);
    }
  }

  async function submitReview(e) {
    e.preventDefault();
    setReviewMsg('');
    setReviewErr('');
    try {
      const { review } = await upsertReview(place._id, {
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment,
      });
      setReviewMsg('Thanks for your review!');
      setReviews((r) => {
        const filtered = r.filter((x) => x._id !== review._id);
        return [review, ...filtered];
      });
      setReviewForm({ rating: 5, comment: '' });
    } catch (err) {
      setReviewErr(err.message);
    }
  }

  if (loading) return <div className="empty-state">Loading…</div>;
  if (error) return <div className="empty-state alert alert-error">{error}</div>;
  if (!place) return null;

  const cover = place.coverImage || place.images?.[0];

  return (
    <div className="page">
      <div className="container">
        <Link href="/places" className="btn-link">
          ← Back to places
        </Link>

        {cover && (
          <div
            className="place-hero"
            style={{ marginTop: 14, backgroundImage: `url(${cover})` }}
          />
        )}

        <div className="place-title-row">
          <div>
            <h1>{place.name}</h1>
            <div className="meta">
              {place.city && <span>📍 {place.city}</span>}
              {place.state && <span>· {place.state}</span>}
              <span className="rating">
                ★ {place.averageRating?.toFixed(1) || '—'} ({place.reviewCount || 0})
              </span>
              {place.entryFee > 0 && <span>· Entry ₹{place.entryFee}</span>}
            </div>
          </div>
          <div className="chip-row">
            {place.category && <span className="tag">{place.category}</span>}
            {place.bestTimeToVisit && <span className="tag">Best: {place.bestTimeToVisit}</span>}
          </div>
        </div>

        <div className="place-grid-2">
          <div>
            <div className="panel">
              <h2>About</h2>
              <p>{place.description}</p>

              {place.specialties?.length > 0 && (
                <>
                  <h2 style={{ marginTop: 18 }}>Specialties</h2>
                  <div className="chip-row">
                    {place.specialties.map((s) => (
                      <span key={s} className="tag">
                        {s}
                      </span>
                    ))}
                  </div>
                </>
              )}

              {place.famousFeatures?.length > 0 && (
                <>
                  <h2 style={{ marginTop: 18 }}>Famous features</h2>
                  <ul style={{ paddingLeft: 18, marginTop: 8 }}>
                    {place.famousFeatures.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </>
              )}

              {place.timings && (
                <p style={{ marginTop: 12, color: 'var(--muted)' }}>
                  Timings: {place.timings}
                </p>
              )}
            </div>

            <div className="panel">
              <h2>Reviews</h2>
              {reviews.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>Be the first to review this place.</p>
              ) : (
                reviews.map((r) => (
                  <div className="review" key={r._id}>
                    <div className="who">
                      <strong>{r.user?.name || 'Anonymous'}</strong>
                      <span className="stars">{'★'.repeat(r.rating)}</span>
                    </div>
                    {r.comment && <p>{r.comment}</p>}
                    <p style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                      {formatDate(r.createdAt)}
                    </p>
                  </div>
                ))
              )}

              {isAuthed && (
                <form onSubmit={submitReview} style={{ marginTop: 16 }}>
                  <h2 style={{ fontSize: '1.1rem' }}>Your review</h2>
                  {reviewErr && <div className="alert alert-error">{reviewErr}</div>}
                  {reviewMsg && <div className="alert alert-success">{reviewMsg}</div>}
                  <label>Rating</label>
                  <select
                    value={reviewForm.rating}
                    onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} star{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                  <label>Comment</label>
                  <textarea
                    rows={3}
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, comment: e.target.value })
                    }
                    placeholder="Tell other travellers what to expect…"
                  />
                  <button type="submit" className="btn-primary">
                    Submit review
                  </button>
                </form>
              )}
            </div>
          </div>

          <aside>
            <div className="panel">
              <h2>Book this place</h2>
              {!isAuthed && (
                <p style={{ color: 'var(--muted)' }}>
                  <Link href="/login" className="btn-link">
                    Login
                  </Link>{' '}
                  to book. Signed in as <strong>{user?.name}</strong>.
                </p>
              )}

              {bookingErr && <div className="alert alert-error">{bookingErr}</div>}
              {bookingMsg && <div className="alert alert-success">{bookingMsg}</div>}

              <form onSubmit={submitBooking}>
                <label>Visit date</label>
                <input
                  type="datetime-local"
                  value={bookingForm.date}
                  onChange={(e) => updateBooking('date', e.target.value)}
                />
                <label>Number of people</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={bookingForm.numberOfPeople}
                  onChange={(e) => updateBooking('numberOfPeople', e.target.value)}
                />
                <label>Total amount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={bookingForm.totalAmount}
                  onChange={(e) => updateBooking('totalAmount', e.target.value)}
                />
                <label>Contact phone</label>
                <input
                  type="tel"
                  value={bookingForm.contactPhone}
                  onChange={(e) => updateBooking('contactPhone', e.target.value)}
                  placeholder="9876543210"
                />
                <label>Special requests</label>
                <textarea
                  rows={3}
                  value={bookingForm.specialRequests}
                  onChange={(e) => updateBooking('specialRequests', e.target.value)}
                  placeholder="Wheelchair access, vegetarian meals…"
                />
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={bookingBusy || !isAuthed}
                  style={{ width: '100%', marginTop: 8 }}
                >
                  {bookingBusy ? 'Booking…' : 'Confirm booking'}
                </button>
              </form>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
