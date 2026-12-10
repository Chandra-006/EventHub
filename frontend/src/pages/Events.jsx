
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus, CalendarDays, Trash2, ExternalLink, Pencil
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchEvents = async () => {
    try {
      const { data } = await api.get('/events');
      setEvents(data.events || []);
    } catch {
      setError('Unable to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/events/${id}/status`, { status });
      await fetchEvents();
    } catch {
      setError('Unable to update event status.');
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      await api.delete(`/events/${id}`);
      await fetchEvents();
    } catch {
      setError('Unable to delete event.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      <main className="ml-64 min-h-screen p-6 md:p-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Events</h1>
            <p className="mt-1 text-slate-500">
              Create and manage your events.
            </p>
          </div>

          <button
            onClick={() => navigate('/events/create')}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white"
          >
            <Plus size={19} /> Create Event
          </button>
        </div>

        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-red-600">
            {error}
          </p>
        )}

        {loading ? (
          <p>Loading events...</p>
        ) : events.length === 0 ? (
          <div className="rounded-xl bg-white p-12 text-center">
            <CalendarDays className="mx-auto mb-3 text-slate-400" size={42} />
            <h2 className="font-semibold">No events found</h2>
            <p className="mt-2 text-sm text-slate-500">
              Create your first event to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <div
                key={event._id}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {event.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      {event.category}
                    </p>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs capitalize">
                    {event.status}
                  </span>
                </div>

                <p className="mb-2 text-sm text-slate-600">
                  <CalendarDays className="mr-2 inline" size={16} />
                  {new Date(event.eventDate).toLocaleDateString()}
                </p>

                <p className="mb-5 text-sm text-slate-600">
                  {event.venue}
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => navigate(`/events/edit/${event._id}`)}
                    className="flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700"
                  >
                    <Pencil size={16} /> Edit
                  </button>

                  <button
                    onClick={() =>
                      updateStatus(
                        event._id,
                        event.status === 'published' ? 'closed' : 'published'
                      )
                    }
                    className="flex-1 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-600"
                  >
                    {event.status === 'published' ? 'Close' : 'Publish'}
                  </button>

                  {event.status === 'published' && (
                    <button
                      onClick={() => navigate(`/event/${event.slug}`)}
                      className="rounded-lg bg-green-50 p-2 text-green-700"
                      title="Preview public page"
                    >
                      <ExternalLink size={18} />
                    </button>
                  )}

                  <button
                    onClick={() => deleteEvent(event._id)}
                    className="rounded-lg bg-red-50 p-2 text-red-600"
                    title="Delete event"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
