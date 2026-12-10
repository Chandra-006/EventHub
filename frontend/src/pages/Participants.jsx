
import { useEffect, useMemo, useState } from 'react';
import {
  Download,
  Search,
  Users,
  Eye,
  X,
  Filter,
  Calendar,
  Ticket,
  Mail,
  Phone,
  Hash,
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

function Participants() {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [participants, setParticipants] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedTicket, setSelectedTicket] = useState('all');
  const [selectedParticipant, setSelectedParticipant] = useState(null);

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
      setSelectedParticipant(null);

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

  const getResponses = (participant) => {
    const responses = participant?.responses;

    if (responses instanceof Map) {
      return Object.fromEntries(responses);
    }

    return responses || {};
  };

  const getParticipantName = (participant) => {
    const responses = getResponses(participant);

    return (
      responses.fullName ||
      responses.name ||
      responses['Full Name'] ||
      '—'
    );
  };

  const getParticipantEmail = (participant) => {
    const responses = getResponses(participant);

    return responses.email || responses['Email Address'] || '—';
  };

  const getParticipantPhone = (participant) => {
    const responses = getResponses(participant);

    return responses.phone || responses['Phone Number'] || '—';
  };

  const ticketCategories = useMemo(() => {
    return [
      ...new Set(
        participants
          .map((participant) => participant.ticketCategoryName)
          .filter(Boolean)
      ),
    ];
  }, [participants]);

  const filteredParticipants = useMemo(() => {
    const term = search.trim().toLowerCase();

    return participants.filter((participant) => {
      const responses = getResponses(participant);

      const searchableText = [
        getParticipantName(participant),
        getParticipantEmail(participant),
        getParticipantPhone(participant),
        participant.registrationId,
        participant.ticketCategoryName,
        ...Object.values(responses).map((value) =>
          Array.isArray(value) ? value.join(' ') : String(value ?? '')
        ),
      ]
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchableText.includes(term);

      const matchesTicket =
        selectedTicket === 'all' ||
        participant.ticketCategoryName === selectedTicket;

      return matchesSearch && matchesTicket;
    });
  }, [participants, search, selectedTicket]);

  const exportCSV = () => {
    if (filteredParticipants.length === 0) return;

    const rows = filteredParticipants.map((participant) => {
      const responses = getResponses(participant);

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

    // Quote every cell and escape embedded quotes so participant-entered values stay valid CSV.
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
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const formatValue = (value) => {
    if (Array.isArray(value)) {
      return value.join(', ');
    }

    if (value === null || value === undefined || value === '') {
      return '—';
    }

    return String(value);
  };

  const selectedEventDetails = events.find(
    (event) => event._id === selectedEvent
  );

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

        {/* Event Selection */}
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

        {/* Statistics */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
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

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Ticket Categories
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {ticketCategories.length}
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="mb-6 flex flex-col gap-4 rounded-xl bg-white p-5 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone or registration ID..."
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="relative w-full sm:w-64">
            <Filter
              size={18}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <select
              value={selectedTicket}
              onChange={(e) => setSelectedTicket(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
            >
              <option value="all">All Ticket Categories</option>

              {ticketCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Participants Table */}
        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Registered Participants
            </h2>

            {selectedEventDetails && (
              <p className="mt-1 text-sm text-slate-500">
                {selectedEventDetails.title}
              </p>
            )}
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
              <Users
                className="mx-auto mb-3 text-slate-300"
                size={40}
              />

              <p className="font-medium text-slate-700">
                No participants found
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or ticket filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Participant
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Email
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Phone
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Ticket
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Registration ID
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Registered On
                    </th>
                    <th className="px-5 py-4 font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredParticipants.map((participant) => (
                    <tr
                      key={participant._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-900">
                        {getParticipantName(participant)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {getParticipantEmail(participant)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {getParticipantPhone(participant)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                          {participant.ticketCategoryName || '—'}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium text-indigo-600">
                        {participant.registrationId}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {participant.createdAt
                          ? new Date(
                              participant.createdAt
                            ).toLocaleDateString()
                          : '—'}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <button
                          onClick={() =>
                            setSelectedParticipant(participant)
                          }
                          className="flex items-center gap-2 rounded-lg border border-indigo-200 px-3 py-2 text-indigo-600 hover:bg-indigo-50"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Participant Details Modal */}
      {selectedParticipant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedParticipant(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Participant Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Complete registration information
                </p>
              </div>

              <button
                onClick={() => setSelectedParticipant(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-slate-500">
                    <Users size={17} />
                    <span className="text-sm">Participant Name</span>
                  </div>

                  <p className="font-semibold text-slate-900">
                    {getParticipantName(selectedParticipant)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-slate-500">
                    <Mail size={17} />
                    <span className="text-sm">Email</span>
                  </div>

                  <p className="break-all font-semibold text-slate-900">
                    {getParticipantEmail(selectedParticipant)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-slate-500">
                    <Phone size={17} />
                    <span className="text-sm">Phone</span>
                  </div>

                  <p className="font-semibold text-slate-900">
                    {getParticipantPhone(selectedParticipant)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-slate-500">
                    <Ticket size={17} />
                    <span className="text-sm">Ticket Category</span>
                  </div>

                  <p className="font-semibold text-slate-900">
                    {selectedParticipant.ticketCategoryName || '—'}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-slate-500">
                    <Hash size={17} />
                    <span className="text-sm">Registration ID</span>
                  </div>

                  <p className="break-all font-semibold text-indigo-600">
                    {selectedParticipant.registrationId || '—'}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-2 flex items-center gap-2 text-slate-500">
                    <Calendar size={17} />
                    <span className="text-sm">Registered On</span>
                  </div>

                  <p className="font-semibold text-slate-900">
                    {selectedParticipant.createdAt
                      ? new Date(
                          selectedParticipant.createdAt
                        ).toLocaleString()
                      : '—'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-semibold text-slate-900">
                  All Registration Responses
                </h3>

                <div className="space-y-3">
                  {Object.entries(
                    getResponses(selectedParticipant)
                  ).map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-lg border border-slate-200 p-4"
                    >
                      <p className="mb-1 text-sm text-slate-500">
                        {key}
                      </p>

                      <p className="break-words font-medium text-slate-900">
                        {formatValue(value)}
                      </p>
                    </div>
                  ))}

                  {Object.keys(
                    getResponses(selectedParticipant)
                  ).length === 0 && (
                    <p className="text-sm text-slate-500">
                      No additional responses available.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 p-5 text-right">
              <button
                onClick={() => setSelectedParticipant(null)}
                className="rounded-lg bg-slate-900 px-5 py-2.5 font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Participants;
