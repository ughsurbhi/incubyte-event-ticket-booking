
import { useState } from 'react';
import axios from 'axios';
import type { Event } from '../../types/event';
import { createBooking } from '../../services/booking.service';

interface EventCardProps {
  event: Event;
  onBookingSuccess: () => void;
}

const EventCard = ({ event, onBookingSuccess }: EventCardProps) => {
  const [quantity, setQuantity] = useState('1');
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const ticketCount = Number(quantity);

  const isValidQuantity =
    Number.isInteger(ticketCount) &&
    ticketCount > 0 &&
    ticketCount <= event.availableSeats;

  const handleBooking = async () => {
    if (!isValidQuantity) return;

    setIsBooking(true);
    setError('');
    setSuccess('');

    try {
      const response = await createBooking(event.id, ticketCount);

      setSuccess(response.message || 'Tickets booked successfully!');
      setQuantity('1');
      onBookingSuccess();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message || 'Booking failed. Please try again.'
        );
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <article className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500">
      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400">
          {event.category}
        </span>
        <span className="text-xs text-slate-500">{event.eventCode}</span>
      </div>

      <h2 className="mb-3 text-xl font-semibold">{event.name}</h2>

      <div className="space-y-2 text-sm text-slate-400">
        <p>Venue: {event.venue}</p>
        <p>Date: {new Date(event.dateTime).toLocaleString()}</p>
        <p>Available seats: {event.availableSeats}</p>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
        <span className="text-lg font-semibold">
          ₹{Number(event.ticketPrice).toFixed(2)}
        </span>
        <span className="text-xs text-slate-500">
          {event.availableSeats > 0 ? 'Available' : 'Sold out'}
        </span>
      </div>

      {event.availableSeats > 0 && (
        <div className="mt-5">
         <label
  htmlFor={`ticket-quantity-${event.id}`}
  className="mb-2 block text-sm text-slate-300"
>
  Number of tickets
</label>

          <input id={`ticket-quantity-${event.id}`}
            type="number"
            min="1"
            max={event.availableSeats}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-500"
          />

          <p className="mt-2 text-sm text-slate-400">
            Total: ₹{(Number(event.ticketPrice) * (ticketCount || 0)).toFixed(2)}
          </p>

          <button
            onClick={handleBooking}
            disabled={!isValidQuantity || isBooking}
            className="mt-4 w-full rounded-lg bg-indigo-600 px-4 py-3 font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isBooking ? 'Booking...' : 'Book Tickets'}
          </button>
        </div>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-400">{error}</p>
      )}

      {success && (
        <p className="mt-3 text-sm text-green-400">{success}</p>
      )}
    </article>
  );
};

export default EventCard;
