
import { useEffect, useState } from 'react';
import { getEvents } from '../../services/event.service';
import type { Event as EventItem } from '../../types/event';
import EventCard from './EventCard';
const Events = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);
  useEffect(() => {
    let isActive = true;

    const fetchEvents = async () => {
      setIsLoading(true);
      setError('');

      try {
        const data = await getEvents({
          search: search.trim() || undefined,
          category: category || undefined,
        });

        if (isActive) setEvents(data);
      } catch {
        if (isActive) {
          setError('Unable to load events. Please try again.');
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    fetchEvents();

    return () => {
      isActive = false;
    };
  }, [search, category, refreshKey]);

  const categories = [...new Set(events.map((event) => event.category))];

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-indigo-400">
            Discover experiences
          </p>
          <h1 className="text-4xl font-bold">Upcoming Events</h1>
          <p className="mt-3 text-slate-400">
            Find your next experience and book your tickets.
          </p>
        </div>

        <div className="mb-8 flex flex-col gap-4 sm:flex-row">
          <input
            type="text"
            placeholder="Search events by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-indigo-500"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 outline-none focus:border-indigo-500"
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {isLoading && (
          <p className="py-12 text-center text-slate-400">
            Loading events...
          </p>
        )}

        {!isLoading && error && (
          <p className="py-12 text-center text-red-400">{error}</p>
        )}

        {!isLoading && !error && events.length === 0 && (
          <p className="py-12 text-center text-slate-400">
            No events found.
          </p>
        )}

        {!isLoading && !error && events.length > 0 && (
        //   <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        //     {events.map((event) => (
        //       <article
        //         key={event.id}
        //         className="rounded-xl border border-slate-800 bg-slate-900 p-6 transition hover:border-indigo-500"
        //       >
        //         <div className="mb-4 flex items-center justify-between">
        //           <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-400">
        //             {event.category}
        //           </span>
        //           <span className="text-xs text-slate-500">
        //             {event.eventCode}
        //           </span>
        //         </div>

        //         <h2 className="mb-3 text-xl font-semibold">{event.name}</h2>

        //         <div className="space-y-2 text-sm text-slate-400">
        //           <p>Venue: {event.venue}</p>
        //           <p>
        //             Date: {new Date(event.dateTime).toLocaleString()}
        //           </p>
        //           <p>Available seats: {event.availableSeats}</p>
        //         </div>

        //         <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
        //           <span className="text-lg font-semibold">
        //             ₹{Number(event.ticketPrice).toFixed(2)}
        //           </span>
        //           <span className="text-xs text-slate-500">
        //             {event.availableSeats > 0 ? 'Available' : 'Sold out'}
        //           </span>
        //         </div>
        //       </article>
        //     ))}
        //   </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
  {events.map((event) => (
    <EventCard
      key={event.id}
      event={event}
      onBookingSuccess={() => setRefreshKey((prev) => prev + 1)}
    />
  ))}
</div>
        )}
      </div>
    </div>
  );
};

export default Events;
