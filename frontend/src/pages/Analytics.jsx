
import { useEffect, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Users,
  Ticket,
  CheckCircle,
  TrendingUp,
  RefreshCw,
} from 'lucide-react';

import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function Analytics() {
  const [analytics, setAnalytics] = useState({
    events: [],
    totalEvents: 0,
    totalRegistrations: 0,
    totalCheckIns: 0,
    totalCapacity: 0,
    categoryStats: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError('');

      const eventsResponse = await api.get('/events');
      const events = eventsResponse.data.events || [];

      let totalRegistrations = 0;
      let totalCheckIns = 0;
      let totalCapacity = 0;
      const eventStats = [];
      const categoryMap = {};

      // Participant data is fetched per event; aggregate only events returned for this organization.
      await Promise.all(
        events.map(async (event) => {
          const participantResponse = await api.get(
            `/participants/event/${event._id}`
          );

          const participants =
            participantResponse.data.participants || [];

          const checkedIn = participants.filter(
            (participant) => participant.isCheckedIn
          ).length;

          const capacity = (event.ticketCategories || []).reduce(
            (sum, category) => sum + Number(category.quantity || 0),
            0
          );

          totalRegistrations += participants.length;
          totalCheckIns += checkedIn;
          totalCapacity += capacity;

          (event.ticketCategories || []).forEach((category) => {
            const categoryName = category.name || 'Other';

            if (!categoryMap[categoryName]) {
              categoryMap[categoryName] = {
                name: categoryName,
                capacity: 0,
                registered: 0,
              };
            }

            categoryMap[categoryName].capacity += Number(
              category.quantity || 0
            );

            categoryMap[categoryName].registered += Number(
              category.registeredCount || 0
            );
          });

          eventStats.push({
            ...event,
            registrations: participants.length,
            checkIns: checkedIn,
            capacity,
            attendanceRate: participants.length
              ? Math.round((checkedIn / participants.length) * 100)
              : 0,
          });
        })
      );

      eventStats.sort(
        (a, b) => b.registrations - a.registrations
      );

      setAnalytics({
        events: eventStats,
        totalEvents: events.length,
        totalRegistrations,
        totalCheckIns,
        totalCapacity,
        categoryStats: Object.values(categoryMap),
      });
    } catch (err) {
      console.error('Analytics error:', err);
      setError(
        err.response?.data?.message ||
        'Unable to load analytics. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  const attendanceRate = analytics.totalRegistrations
    ? Math.round(
        (analytics.totalCheckIns / analytics.totalRegistrations) * 100
      )
    : 0;

  const registrationRate = analytics.totalCapacity
    ? Math.min(
        Math.round(
          (analytics.totalRegistrations / analytics.totalCapacity) * 100
        ),
        100
      )
    : 0;

  const statCards = [
    {
      title: 'Total Events',
      value: analytics.totalEvents,
      icon: CalendarDays,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Total Registrations',
      value: analytics.totalRegistrations,
      icon: Users,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Successful Check-ins',
      value: analytics.totalCheckIns,
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Total Ticket Capacity',
      value: analytics.totalCapacity,
      icon: Ticket,
      color: 'bg-orange-100 text-orange-600',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      <main className="ml-64 min-h-screen p-6 md:p-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Event Analytics
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Track registrations, ticket capacity and attendance.
              </p>
            </div>

            <button
              onClick={loadAnalytics}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="rounded-xl bg-white p-12 text-center text-slate-500 shadow-sm">
              Loading analytics...
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className="rounded-2xl bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-slate-500">
                            {stat.title}
                          </p>
                          <h2 className="mt-2 text-3xl font-bold text-slate-900">
                            {stat.value}
                          </h2>
                        </div>

                        <div className={`rounded-xl p-3 ${stat.color}`}>
                          <Icon size={23} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <section className="rounded-2xl bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center gap-2">
                    <TrendingUp className="text-indigo-600" size={21} />
                    <h2 className="font-bold text-slate-900">
                      Registration Overview
                    </h2>
                  </div>

                  <div className="mb-5">
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-slate-500">
                        Ticket capacity used
                      </span>
                      <strong>{registrationRate}%</strong>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${registrationRate}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">
                        Registered
                      </p>
                      <p className="mt-1 text-2xl font-bold">
                        {analytics.totalRegistrations}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">
                        Remaining capacity
                      </p>
                      <p className="mt-1 text-2xl font-bold">
                        {Math.max(
                          analytics.totalCapacity -
                            analytics.totalRegistrations,
                          0
                        )}
                      </p>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center gap-2">
                    <CheckCircle className="text-green-600" size={21} />
                    <h2 className="font-bold text-slate-900">
                      Attendance Overview
                    </h2>
                  </div>

                  <div className="flex items-center gap-6">
                    <div
                      className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full"
                      style={{
                        background: `conic-gradient(#16a34a ${attendanceRate}%, #e2e8f0 0)`,
                      }}
                    >
                      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white">
                        <span className="text-2xl font-bold text-slate-900">
                          {attendanceRate}%
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm">
                      <p>
                        <span className="mr-2 inline-block h-3 w-3 rounded-full bg-green-600" />
                        Checked in: <strong>{analytics.totalCheckIns}</strong>
                      </p>
                      <p>
                        <span className="mr-2 inline-block h-3 w-3 rounded-full bg-slate-200" />
                        Not checked in:{' '}
                        <strong>
                          {Math.max(
                            analytics.totalRegistrations -
                              analytics.totalCheckIns,
                            0
                          )}
                        </strong>
                      </p>
                    </div>
                  </div>
                </section>
              </div>

              <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-5 font-bold text-slate-900">
                  Event Performance
                </h2>

                {analytics.events.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    No events available yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead>
                        <tr className="border-b text-xs uppercase text-slate-500">
                          <th className="px-3 py-3">Event</th>
                          <th className="px-3 py-3">Registrations</th>
                          <th className="px-3 py-3">Check-ins</th>
                          <th className="px-3 py-3">Capacity</th>
                          <th className="px-3 py-3">Attendance</th>
                        </tr>
                      </thead>

                      <tbody>
                        {analytics.events.map((event) => (
                          <tr
                            key={event._id}
                            className="border-b last:border-0"
                          >
                            <td className="px-3 py-4 font-semibold text-slate-800">
                              {event.title}
                            </td>
                            <td className="px-3 py-4">
                              {event.registrations}
                            </td>
                            <td className="px-3 py-4">
                              {event.checkIns}
                            </td>
                            <td className="px-3 py-4">
                              {event.capacity}
                            </td>
                            <td className="px-3 py-4">
                              <div className="flex items-center gap-2">
                                <div className="h-2 w-20 overflow-hidden rounded-full bg-slate-100">
                                  <div
                                    className="h-full rounded-full bg-green-500"
                                    style={{
                                      width: `${event.attendanceRate}%`,
                                    }}
                                  />
                                </div>
                                <span>{event.attendanceRate}%</span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
                <h2 className="mb-5 font-bold text-slate-900">
                  Ticket Category Statistics
                </h2>

                {analytics.categoryStats.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500">
                    No ticket categories available.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {analytics.categoryStats.map((category) => {
                      const percentage = category.capacity
                        ? Math.min(
                            Math.round(
                              (category.registered / category.capacity) * 100
                            ),
                            100
                          )
                        : 0;

                      return (
                        <div key={category.name}>
                          <div className="mb-2 flex justify-between text-sm">
                            <span className="font-medium text-slate-700">
                              {category.name}
                            </span>
                            <span className="text-slate-500">
                              {category.registered} / {category.capacity}
                            </span>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-indigo-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
