import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin } from 'lucide-react';
import api from '../services/api';

export default function DiscoverEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await api.get('/participants/public');
        setEvents(data.events || []);
      } catch {
        setError('Unable to load public events. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 px-6 py-12 text-white">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-300">
            EventHub
          </p>
          <h1 className="mt-2 text-4xl font-bold">Discover events</h1>
          <p className="mt-3 max-w-2xl text-slate-300">
            Explore published events from organizations across EventHub.
          </p>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        {loading ? (
          <p className="text-center text-slate-600">Loading events...</p>
        ) : error ? (
          <p className="rounded-lg bg-red-50 p-4 text-center text-red-700">
            {error}
          </p>
        ) : events.length === 0 ? (
          <p className="rounded-xl bg-white p-10 text-center text-slate-600 shadow-sm">
            There are no published events yet. Please check back soon.
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event._id}
                className="overflow-hidden rounded-xl bg-white shadow-sm"
              >
                {event.bannerImage ? (
                  <img
                    src={event.bannerImage}
                    alt=""
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="h-3 bg-indigo-600" />
                )}

                <div className="p-5">
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {event.category}
                  </span>
                  <h2 className="mt-4 text-xl font-bold text-slate-900">
                    {event.title}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Hosted by{' '}
                    {event.organization?.organizationName ||
                      event.organizerName ||
                      'Event organizer'}
                  </p>
                  <p className="mt-3 line-clamp-3 text-sm text-slate-600">
                    {event.description}
                  </p>
                  <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <p>
                      <CalendarDays className="mr-2 inline" size={16} />
                      {new Date(event.eventDate).toLocaleDateString()}
                    </p>
                    <p>
                      <MapPin className="mr-2 inline" size={16} />
                      {event.venue}
                    </p>
                  </div>
                  <Link
                    to={`/event/${event.slug}`}
                    className="mt-5 block rounded-lg bg-indigo-600 px-4 py-3 text-center font-semibold text-white hover:bg-indigo-700"
                  >
                    View event and register
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
