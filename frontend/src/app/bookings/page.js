'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { cancelBooking, myBookings } from '@/lib/api';
import { formatDate } from '@/lib/format';
import RequireAuth from '@/lib/RequireAuth';

export default function BookingsPage() {
  return (
    <RequireAuth>
      <MyBookings />
    </RequireAuth>
  );
}

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    setError('');
    try {
      const res = await myBookings();
      setBookings(res.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onCancel(id) {
    if (!confirm('Cancel this booking?')) return;
    setBusyId(id);
    try {
      const { booking } = await cancelBooking(id);
      setBookings((list) =>
        list.map((b) => (b._id === booking._id ? { ...b, ...booking } : b))
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <div className="empty-state">Loading your bookings…</div>;

  return (
    <div className="page">
      <div className="container">
        <div className="section-header">
          <div>
            <h1>My bookings</h1>
            <p>Trips you have reserved across India.</p>
          </div>
          <Link href="/places" className="btn-primary">
            Book another place
          </Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {bookings.length === 0 ? (
          <div className="empty-state">
            You haven&apos;t booked anything yet — head to{' '}
            <Link href="/places" className="btn-link">
              Explore
            </Link>{' '}
            to start planning.
          </div>
        ) : (
          bookings.map((b) => (
            <div className="booking-card" key={b._id}>
              <div className="left">
                <h3>{b.place?.name || 'Place'}</h3>
                <p>
                  📍 {b.place?.city || '—'} · {formatDate(b.date)} ·{' '}
                  {b.numberOfPeople} traveller{b.numberOfPeople > 1 ? 's' : ''}
                </p>
                {b.specialRequests && (
                  <p>Note: {b.specialRequests}</p>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className={`status-pill ${b.status}`}>{b.status}</span>
                {b.status !== 'cancelled' && b.status !== 'completed' && (
                  <button
                    className="btn-link"
                    disabled={busyId === b._id}
                    onClick={() => onCancel(b._id)}
                  >
                    {busyId === b._id ? 'Cancelling…' : 'Cancel'}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
