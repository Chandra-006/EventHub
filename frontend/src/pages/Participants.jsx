
import { useEffect, useMemo, useState } from 'react';
import { Download, Search, Users } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Participants() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState('');
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [loadingParticipants, setLoadingParticipants] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await api.get('/events');
        const eventList = response.data.events || [];

        setEvents(eventList);

        if (eventList.length > 0) {
          setSelectedEvent(eventList[0]._id);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load events.');
      } finally {
        setLoadingEvents(false);
      }
    };

    fetchEvents();
  }, []);

  useEffect(() => {
    if (!selectedEvent) {
      setParticipants([]);
      return;
    }

    const fetchParticipants = async () => {
      setLoadingParticipants(true);
      setError('');

      try {
        const response = await api.get(
          `/participants/event/${selectedEvent}`
        );

        setParticipants(response.data.participants || []);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load participants.'
        );
        setParticipants([]);
      } finally {
        setLoadingParticipants(false);
      }
    };

    fetchParticipants();
  }, [selectedEvent]);

  const filteredParticipants = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return participants;

    return participants.filter((participant) => {
      const responses =
        participant.responses instanceof Map
          ? Object.fromEntries(participant.responses)
          : participant.responses || {};

      const searchableText = [
        participant.registrationId,
        participant.ticketCategoryName,
        ...Object.values(responses),
      ]
        .flat()
        .join(' ')
        .toLowerCase();

      return searchableText.includes(term);
    });
  }, [participants, search]);

  const exportCSV = () => {
    if (filteredParticipants.length === 0) return;

    const rows = filteredParticipants.map((participant) => {
      const responses =
        participant.responses instanceof Map
          ? Object.fromEntries(participant.responses)
          : participant.responses || {};

      return {
        registrationId: participant.registrationId,
        ...responses,
        ticketCategory: participant.ticketCategoryName,
        registeredAt: participant.createdAt
          ? new Date(participant.createdAt).toLocaleString()
          : '',
      };
    });

    const headers = [
      ...new Set(rows.flatMap((row) => Object.keys(row))),
    ];

    const escapeCSV = (value) => {
      const text = Array.isArray(value)
        ? value.join(', ')
        : String(value ?? '');

      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
      headers.map(escapeCSV).join(','),
      ...rows.map((row) =>
        headers.map((header) => escapeCSV(row[header])).join(',')
      ),
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'eventhub-participants.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  const getParticipantName = (participant) => {
    const responses =
      participant.responses instanceof Map
        ? Object.fromEntries(participant.responses)
        : participant.responses || {};

    return (
      responses.fullName ||
      responses.name ||
      responses['Full Name'] ||
      '—'
    );
  };

  const getParticipantEmail = (participant) => {
    const responses =
      participant.responses instanceof Map
        ? Object.fromEntries(participant.responses)
        : participant.responses || {};

    return responses.email || responses['Email Address'] || '—';
  };

  const getParticipantPhone = (participant) => {
    const responses =
      participant.responses instanceof Map
        ? Object.fromEntries(participant.responses)
        : participant.responses || {};

    return responses.phone || responses['Phone Number'] || '—';
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      <main className="ml-64 min-h-screen p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Participants
          </h1>
          <p className="mt-2 text-slate-500">
            View and manage registrations for your events.
          </p>
        </div>

        <div className="mb-6 flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full sm:max-w-md">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Select Event
            </label>

            <select
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              disabled={loadingEvents || events.length === 0}
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
            >
              {events.length === 0 && (
                <option value="">No events available</option>
              )}

              {events.map((event) => (
                <option key={event._id} value={event._id}>
                  {event.title}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={exportCSV}
            disabled={filteredParticipants.length === 0}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={18} />
            Export CSV
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Registrations
                </p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {participants.length}
                </p>
              </div>
              <div className="rounded-lg bg-indigo-50 p-3 text-indigo-600">
                <Users size={24} />
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Showing Participants
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {filteredParticipants.length}
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <div className="relative max-w-md">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search registrations..."
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {error && (
            <p className="p-5 text-sm text-red-600">{error}</p>
          )}

          {loadingEvents || loadingParticipants ? (
            <p className="p-8 text-center text-slate-500">
              Loading participants...
            </p>
          ) : filteredParticipants.length === 0 ? (
            <div className="p-10 text-center">
              <Users className="mx-auto mb-3 text-slate-300" size={40} />
              <p className="font-medium text-slate-700">
                No participants found
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Registrations for this event will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Participant</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                    <th className="px-5 py-4 font-semibold">Phone</th>
                    <th className="px-5 py-4 font-semibold">Ticket</th>
                    <th className="px-5 py-4 font-semibold">Registration ID</th>
                    <th className="px-5 py-4 font-semibold">Registered On</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredParticipants.map((participant) => (
                    <tr key={participant._id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                        {getParticipantName(participant)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {getParticipantEmail(participant)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {getParticipantPhone(participant)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {participant.ticketCategoryName}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-indigo-600">
                        {participant.registrationId}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {participant.createdAt
                          ? new Date(participant.createdAt).toLocaleDateString()
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Participants;
