
import { useEffect, useState } from 'react';
import { CalendarDays, Users, TrendingUp, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function Dashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await api.get('/events');
        setEvents(data.events || []);
      } catch (error) {
        console.error('Failed to fetch events:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const activeEvents = events.filter(
    (event) => event.status === 'published'
  ).length;

  const stats = [
    {
      title: 'Total Events',
      value: events.length,
      icon: CalendarDays,
      color: 'bg-indigo-100 text-indigo-600',
    },
    {
      title: 'Active Events',
      value: activeEvents,
      icon: TrendingUp,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Total Registrations',
      value: 'Coming soon',
      icon: Users,
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      {/* Fixed sidebar space: 256px */}
      <main className="ml-64 min-w-0 min-h-screen p-6 md:p-8">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">
              Dashboard
            </h2>
            <p className="mt-1 text-slate-500">
              Manage your events from one place.
            </p>
          </div>

          <button
            onClick={() => navigate('/events/create')}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            <Plus size={19} />
            Create Event
          </button>
        </div>

        {/* Dashboard Statistics */}
        <div className="grid gap-5 md:grid-cols-3">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-xl bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    {stat.title}
                  </p>

                  <div className={`rounded-lg p-3 ${stat.color}`}>
                    <Icon size={22} />
                  </div>
                </div>

                <h3 className="mt-4 text-3xl font-bold text-slate-900">
                  {stat.value}
                </h3>
              </div>
            );
          })}
        </div>

        {/* Recent Events */}
        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                Your Events
              </h3>
              <p className="text-sm text-slate-500">
                Recently created events
              </p>
            </div>

            <button
              onClick={() => navigate('/events')}
              className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
            >
              View all
            </button>
          </div>

          {loading ? (
            <p className="py-8 text-center text-slate-500">
              Loading events...
            </p>
          ) : events.length === 0 ? (
            <div className="py-12 text-center">
              <CalendarDays
                className="mx-auto mb-3 text-slate-400"
                size={40}
              />

              <p className="font-semibold text-slate-700">
                No events created yet
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Create your first event to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {events.slice(0, 5).map((event) => (
                <div
                  key={event._id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-100 p-4"
                >
                  <div>
                    <h4 className="font-semibold text-slate-800">
                      {event.title}
                    </h4>

                    <p className="text-sm text-slate-500">
                      {new Date(event.eventDate).toLocaleDateString()} · {event.venue}
                    </p>
                  </div>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-600">
                    {event.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}
