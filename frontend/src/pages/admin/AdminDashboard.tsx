import { useEffect, useState, type FormEvent } from 'react';
import {getErrorMessage} from '../../utils/errorHandler';
//import axios from 'axios';
import {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} from '../../services/event.service';
import type { Event } from '../../types/event';

const initialForm = {
  eventCode: '',
  name: '',
  venue: '',
  category: '',
  dateTime: '',
  ticketPrice: '',
  totalSeats: '',
};



const toLocalDateTime = (date: string) => {
  const parsed = new Date(date);
  parsed.setMinutes(parsed.getMinutes() - parsed.getTimezoneOffset());
  return parsed.toISOString().slice(0, 16);
};

const AdminDashboard = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingEvent, setEditingEvent] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    venue: '',
    category: '',
    dateTime: '',
    ticketPrice: '',
  });
  const [seatInputs, setSeatInputs] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchEvents = async (showLoading = true) => {
  if (showLoading) {
    setIsLoading(true);
  }

  try {
    const data = await getEvents();
    setEvents(data);
    setError('');
  } catch (err: unknown) {
    setError(getErrorMessage(err, 'Unable to load events.'));
  } finally {
    if (showLoading) {
      setIsLoading(false);
    }
  }
};

useEffect(() => {
  let isMounted = true;

  const loadEvents = async () => {
    try {
      const data = await getEvents();

      if (isMounted) {
        setEvents(data);
      }
    } catch (err: unknown) {
      if (isMounted) {
        setError(getErrorMessage(err, 'Unable to load events.'));
      }
    } finally {
      if (isMounted) {
        setIsLoading(false);
      }
    }
  };

  void loadEvents();

  return () => {
    isMounted = false;
  };
}, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCreateEvent = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      await createEvent({
        eventCode: form.eventCode.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        totalSeats: Number(form.totalSeats),
      });

      setSuccess('Event created successfully!');
      setForm(initialForm);
      await fetchEvents(false);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to create event.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditing = (event: Event) => {
    setEditingEvent(event.id);
    setEditForm({
      name: event.name,
      venue: event.venue,
      category: event.category,
      dateTime: toLocalDateTime(event.dateTime),
      ticketPrice: String(event.ticketPrice),
    });
    setError('');
    setSuccess('');
  };

  const handleUpdateEvent = async (
    e: FormEvent,
    eventId: string
  ) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await updateEvent(eventId, {
        name: editForm.name.trim(),
        venue: editForm.venue.trim(),
        category: editForm.category.trim(),
        dateTime: new Date(editForm.dateTime).toISOString(),
        ticketPrice: Number(editForm.ticketPrice),
      });

      setEditingEvent(null);
      setSuccess('Event updated successfully!');
      await fetchEvents(false);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to update event.'));
    }
  };

  const handleDeleteEvent = async (event: Event) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${event.name}"?`
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      await deleteEvent(event.id);
      setSuccess('Event deleted successfully!');
      await fetchEvents(false);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to delete event.'));
    }
  };

  const handleAddSeats = async (eventId: string) => {
    const additionalSeats = Number(seatInputs[eventId]);

    if (!Number.isInteger(additionalSeats) || additionalSeats <= 0) {
      setError('Enter a valid positive number of seats.');
      return;
    }

    setError('');
    setSuccess('');

    try {
      await addSeats(eventId, additionalSeats);
      setSeatInputs((prev) => ({ ...prev, [eventId]: '' }));
      setSuccess('Seats added successfully!');
      await fetchEvents(false);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Unable to add seats.'));
    }
  };

  const fields = [
    { name: 'eventCode', label: 'Event Code', type: 'text' },
    { name: 'name', label: 'Event Name', type: 'text' },
    { name: 'venue', label: 'Venue', type: 'text' },
    { name: 'category', label: 'Category', type: 'text' },
    { name: 'dateTime', label: 'Date and Time', type: 'datetime-local' },
    { name: 'ticketPrice', label: 'Ticket Price (₹)', type: 'number' },
    { name: 'totalSeats', label: 'Total Seats', type: 'number' },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-950 px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-indigo-400">
            Administration
          </p>
          <h1 className="text-4xl font-bold">Admin Dashboard</h1>
          <p className="mt-3 text-slate-400">
            Create and manage upcoming events.
          </p>
        </div>

        {error && (
          <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
            {error}
          </p>
        )}

        {success && (
          <p className="mb-4 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-400">
            {success}
          </p>
        )}

        <section className="mb-12 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="mb-6 text-xl font-semibold">Create Event</h2>

          <form onSubmit={handleCreateEvent}>
            <div className="grid gap-5 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm text-slate-300">
                    {field.label}
                  </label>
                  <input
                    required
                    name={field.name}
                    type={field.type}
                    value={form[field.name]}
                    onChange={handleChange}
                    min={
                      field.name === 'ticketPrice' ? '0' :
                      field.name === 'totalSeats' ? '1' : undefined
                    }
                    step={field.name === 'ticketPrice' ? '0.01' : undefined}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
                  />
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 rounded-lg bg-indigo-600 px-6 py-3 font-medium transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create Event'}
            </button>
          </form>
        </section>

        <section>
          <h2 className="mb-6 text-xl font-semibold">Existing Events</h2>

          {isLoading && (
            <p className="text-slate-400">Loading events...</p>
          )}

          {!isLoading && events.length === 0 && (
            <p className="text-slate-400">No upcoming events found.</p>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event.id}
                className="rounded-xl border border-slate-800 bg-slate-900 p-5"
              >
                <span className="text-xs text-indigo-400">
                  {event.category}
                </span>

                <h3 className="mt-2 text-lg font-semibold">{event.name}</h3>

                <div className="mt-3 space-y-2 text-sm text-slate-400">
                  <p>Code: {event.eventCode}</p>
                  <p>Venue: {event.venue}</p>
                  <p>{new Date(event.dateTime).toLocaleString()}</p>
                  <p>Price: ₹{Number(event.ticketPrice).toFixed(2)}</p>
                  <p>
                    Seats: {event.availableSeats} available / {event.totalSeats} total
                  </p>
                </div>

                {editingEvent === event.id ? (
                  <form
                    onSubmit={(e) => handleUpdateEvent(e, event.id)}
                    className="mt-5 space-y-3 border-t border-slate-700 pt-4"
                  >
                    <h4 className="font-medium">Edit Event</h4>

                    {[
                      { name: 'name', label: 'Event Name', type: 'text' },
                      { name: 'venue', label: 'Venue', type: 'text' },
                      { name: 'category', label: 'Category', type: 'text' },
                      { name: 'dateTime', label: 'Date and Time', type: 'datetime-local' },
                      { name: 'ticketPrice', label: 'Ticket Price', type: 'number' },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="mb-1 block text-xs text-slate-400">
                          {field.label}
                        </label>
                        <input
                          required
                          type={field.type}
                          value={editForm[field.name as keyof typeof editForm]}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              [field.name]: e.target.value,
                            })
                          }
                          min={field.name === 'ticketPrice' ? '0' : undefined}
                          step={field.name === 'ticketPrice' ? '0.01' : undefined}
                          className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-white outline-none focus:border-indigo-500"
                        />
                      </div>
                    ))}

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm hover:bg-indigo-500"
                      >
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingEvent(null)}
                        className="rounded-lg border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => startEditing(event)}
                    className="mt-5 w-full rounded-lg border border-indigo-500 px-3 py-2 text-sm text-indigo-400 hover:bg-indigo-500/10"
                  >
                    Edit Event
                  </button>
                )}

                <div className="mt-4 border-t border-slate-700 pt-4">
                  <label className="mb-2 block text-sm text-slate-300">
                    Add more seats
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Number of seats"
                      value={seatInputs[event.id] || ''}
                      onChange={(e) =>
                        setSeatInputs((prev) => ({
                          ...prev,
                          [event.id]: e.target.value,
                        }))
                      }
                      className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                    />
                    <button
                      onClick={() => handleAddSeats(event.id)}
                      className="rounded-lg bg-indigo-600 px-3 py-2 text-sm hover:bg-indigo-500"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteEvent(event)}
                  className="mt-4 w-full rounded-lg border border-red-500/50 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                >
                  Delete Event
                </button>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
