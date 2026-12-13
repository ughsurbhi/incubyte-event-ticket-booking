
import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  getMyBookings,
  cancelBooking,
} from '../../services/booking.service';
import type { Booking } from '../../types/booking';

const MyBookings = () => {
   const [currentTime] = useState(() => Date.now()); 
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const fetchBookings = async () => {
    try {
      setError('');
      const data = await getMyBookings();
      setBookings(data);
    } catch {
      setError('Unable to load your bookings.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
  let isMounted = true;

  const loadBookings = async () => {
    try {
      const data = await getMyBookings();

      if (isMounted) {
        setBookings(data);
      }
    } catch {
      if (isMounted) {
        setError('Unable to load your bookings.');
      }
    } finally {
      if (isMounted) {
        setIsLoading(false);
      }
    }
  };

  void loadBookings();

  return () => {
    isMounted = false;
  };
}, []);

  const handleCancel = async (bookingId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this booking?'
    );

    if (!confirmed) return;

    setCancellingId(bookingId);
    setError('');
    setMessage('');

    try {
      const response = await cancelBooking(bookingId);
      setMessage(response.message || 'Booking cancelled successfully.');
      await fetchBookings();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || 'Unable to cancel this booking.'
        );
      } else {
        setError('Something went wrong.');
      }
    } finally {
      setCancellingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 p-10 text-center text-slate-400">
        Loading your bookings...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl">
        <h1 className="mb-2 text-4xl font-bold">My Bookings</h1>
        <p className="mb-10 text-slate-400">
          View and manage your event tickets.
        </p>

        {message && (
          <p className="mb-6 rounded-lg bg-green-500/10 p-4 text-green-400">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-6 rounded-lg bg-red-500/10 p-4 text-red-400">
            {error}
          </p>
        )}

        {bookings.length === 0 ? (
          <p className="rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
            You haven't booked any events yet.
          </p>
        ) : (
          <div className="space-y-5">
            {bookings.map((booking) => {
              const eventHasStarted =
                new Date(booking.event.dateTime).getTime() <= currentTime;
              const canCancel =
                booking.status === 'CONFIRMED' && !eventHasStarted;

              return (
                <article
                  key={booking.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <span className="text-xs uppercase tracking-wider text-indigo-400">
                        {booking.event.category}
                      </span>

                      <h2 className="mt-2 text-xl font-semibold">
                        {booking.event.name}
                      </h2>

                      <div className="mt-4 space-y-2 text-sm text-slate-400">
                        <p>Venue: {booking.event.venue}</p>
                        <p>
                          Event date:{' '}
                          {new Date(booking.event.dateTime).toLocaleString()}
                        </p>
                        <p>Tickets: {booking.tickets}</p>
                        <p>
                          Booked on:{' '}
                          {new Date(booking.bookedAt).toLocaleString()}
                        </p>
                        <p>
                          Booking ID: {booking.id}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-3 sm:items-end">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          booking.status === 'CONFIRMED'
                            ? 'bg-green-500/10 text-green-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {booking.status}
                      </span>

                      <p className="text-xl font-semibold">
                        ₹{Number(booking.totalPrice).toFixed(2)}
                      </p>

                      {canCancel && (
                        <button
                          onClick={() => handleCancel(booking.id)}
                          disabled={cancellingId === booking.id}
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium hover:bg-red-500 disabled:opacity-50"
                        >
                          {cancellingId === booking.id
                            ? 'Cancelling...'
                            : 'Cancel Booking'}
                        </button>
                      )}

                      {booking.status === 'CANCELLED' && (
                        <p className="text-sm text-slate-500">
                          This booking has been cancelled.
                        </p>
                      )}

                      {booking.status === 'CONFIRMED' &&
                        eventHasStarted && (
                          <p className="text-sm text-slate-500">
                            Cancellation is no longer available.
                          </p>
                        )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
