
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import QRCodeSVG from 'react-qr-code';
import QRCode from 'qrcode';

import {
  CalendarDays,
  MapPin,
  Clock,
  CheckCircle,
  Download,
  Ticket,
} from 'lucide-react';

export default function PublicEvent() {
  const { slug } = useParams();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [responses, setResponses] = useState({});
  const [ticketCategoryId, setTicketCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [registration, setRegistration] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/participants/public/${slug}`);

        setEvent(data.event);
        setTickets(data.remainingTickets || []);

        const availableTicket = (data.remainingTickets || []).find(
          (ticket) => ticket.remaining > 0
        );

        if (availableTicket) {
          setTicketCategoryId(availableTicket.id);
        }
      } catch {
        setError('Event not found or unavailable.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [slug]);

  const updateResponse = (name, value) => {
    setResponses((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateCheckboxResponse = (name, option, checked) => {
    // Checkbox fields submit a list; other input types submit one scalar value.
    setResponses((previous) => {
      const current = Array.isArray(previous[name])
        ? previous[name]
        : [];

      return {
        ...previous,
        [name]: checked
          ? [...current, option]
          : current.filter((item) => item !== option),
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!ticketCategoryId) {
      setError('Please select an available ticket category.');
      return;
    }

    setSubmitting(true);

    try {
      const { data } = await api.post(
        `/participants/public/${slug}/register`,
        { ticketCategoryId, responses }
      );

      if (!data.ticket?.ticketToken) {
        setError(
          'Registration was successful, but the QR ticket could not be generated. Please contact the organizer.'
        );
        return;
      }

      setRegistration(data.ticket);

      // A successful registration is final even if refreshing the remaining-seat display fails.
      try {
        const eventResponse = await api.get(
          `/participants/public/${slug}`
        );
        setTickets(eventResponse.data.remainingTickets || []);
      } catch {
        // Registration is already successful.
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Download QR ticket as PNG
  const downloadTicket = async () => {
    if (!registration?.ticketToken) return;

    setDownloading(true);

    try {
      const qrDataUrl = await QRCode.toDataURL(
        registration.ticketToken,
        {
          width: 500,
          margin: 3,
          errorCorrectionLevel: 'H',
        }
      );

      const link = document.createElement('a');
      link.href = qrDataUrl;
      link.download = `${registration.registrationId}-ticket.png`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('QR download error:', err);
      setError('Unable to download QR ticket.');
    } finally {
      setDownloading(false);
    }
  };

  const renderField = (field) => {
    const commonClass =
      'w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-indigo-500';

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            rows="3"
            required={field.required}
            value={responses[field.name] || ''}
            onChange={(e) =>
              updateResponse(field.name, e.target.value)
            }
            className={commonClass}
          />
        );

      case 'dropdown':
        return (
          <select
            required={field.required}
            value={responses[field.name] || ''}
            onChange={(e) =>
              updateResponse(field.name, e.target.value)
            }
            className={commonClass}
          >
            <option value="">Select an option</option>
            {(field.options || []).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        );

      case 'radio':
        return (
          <div className="space-y-2">
            {(field.options || []).map((option) => (
              <label
                key={option}
                className="flex items-center gap-3 text-sm text-slate-700"
              >
                <input
                  type="radio"
                  name={field.name}
                  value={option}
                  checked={responses[field.name] === option}
                  required={field.required}
                  onChange={() =>
                    updateResponse(field.name, option)
                  }
                  className="h-4 w-4 accent-indigo-600"
                />
                {option}
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-2">
            {(field.options || []).map((option) => (
              <label
                key={option}
                className="flex items-center gap-3 text-sm text-slate-700"
              >
                <input
                  type="checkbox"
                  checked={(responses[field.name] || []).includes(
                    option
                  )}
                  onChange={(e) =>
                    updateCheckboxResponse(
                      field.name,
                      option,
                      e.target.checked
                    )
                  }
                  className="h-4 w-4 accent-indigo-600"
                />
                {option}
              </label>
            ))}
          </div>
        );

      default:
        return (
          <input
            type={
              field.type === 'phone'
                ? 'tel'
                : ['text', 'email', 'number', 'date'].includes(
                    field.type
                  )
                  ? field.type
                  : 'text'
            }
            required={field.required}
            value={responses[field.name] || ''}
            onChange={(e) =>
              updateResponse(field.name, e.target.value)
            }
            className={commonClass}
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="p-10 text-center">
        Loading event...
      </div>
    );
  }

  // Registration success and QR ticket
  if (registration) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-5">
        <div className="w-full max-w-lg rounded-2xl bg-white p-6 text-center shadow-lg sm:p-10">
          <CheckCircle
            className="mx-auto mb-4 text-green-500"
            size={60}
          />

          <h1 className="text-3xl font-bold text-slate-900">
            Registration Successful!
          </h1>

          <p className="mt-3 text-slate-500">
            Your free ticket for {registration.eventName} is ready.
          </p>

          {/* QR Ticket */}
          <div className="mt-7 rounded-xl border border-slate-200 p-5">
            <div className="mb-4">
              <h2 className="text-xl font-bold text-slate-900">
                {registration.eventName}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                EventHub Digital Ticket
              </p>
            </div>

            <div className="mx-auto flex w-fit items-center justify-center rounded-xl bg-white p-4">
              <QRCodeSVG
                value={registration.ticketToken}
                size={210}
                level="H"
              />
            </div>

            <div className="mt-5 space-y-3 text-left">
              <div className="rounded-lg bg-indigo-50 p-3">
                <p className="text-xs text-indigo-500">
                  Registration ID
                </p>

                <p className="mt-1 break-all font-bold text-indigo-700">
                  {registration.registrationId}
                </p>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 py-2">
                <span className="text-sm text-slate-500">
                  Participant
                </span>

                <span className="font-medium text-slate-900">
                  {registration.participantName}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 py-2">
                <span className="text-sm text-slate-500">
                  Ticket Category
                </span>

                <span className="font-medium text-slate-900">
                  {registration.ticketCategory}
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-slate-500">
                  Ticket Status
                </span>

                <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  Valid
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={downloadTicket}
            disabled={downloading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            <Download size={19} />
            {downloading ? 'Downloading...' : 'Download QR Ticket'}
          </button>

          <p className="mt-5 text-sm text-slate-500">
            Please save your ticket and show this QR code at the
            event entrance for verification.
          </p>

          <p className="mt-3 text-xs text-slate-400">
            Each ticket can only be checked in once.
          </p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="p-10 text-center text-red-600">
        {error}
      </div>
    );
  }

  const sections = event.landingPage?.sections || [];
  const primaryColor =
    event.landingPage?.primaryColor || '#4f46e5';

  const registrationFields = event.registrationFields || [];

  const noTicketsAvailable = !tickets.some(
    (ticket) => ticket.remaining > 0
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header
        className="px-6 py-16 text-white"
        style={{
          backgroundColor: '#0f172a',
          borderBottom: `5px solid ${primaryColor}`,
        }}
      >
        <div className="mx-auto max-w-5xl">
          <Link
            to="/discover"
            className="mb-6 inline-block rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
          >
            Browse all events
          </Link>
          <span className="rounded-full bg-white/10 px-4 py-2 text-sm">
            {event.category}
          </span>

          <h1 className="mt-6 text-4xl font-bold md:text-5xl">
            {event.title}
          </h1>

          <p className="mt-4 max-w-2xl text-lg text-slate-300">
            {event.description}
          </p>

          <div className="mt-8 flex flex-wrap gap-6 text-sm text-slate-300">
            <span>
              <CalendarDays className="mr-2 inline" size={18} />
              {new Date(event.eventDate).toLocaleDateString()}
            </span>

            <span>
              <Clock className="mr-2 inline" size={18} />
              {event.startTime} – {event.endTime}
            </span>

            <span>
              <MapPin className="mr-2 inline" size={18} />
              {event.venue}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-5 py-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-xl bg-white p-7 shadow-sm">
            <h2
              className="mb-3 text-2xl font-bold"
              style={{ color: primaryColor }}
            >
              About the Event
            </h2>

            <p className="leading-7 text-slate-600">
              {event.description}
            </p>
          </section>

          {sections
            .filter((section) => section.visible)
            .map((section) => (
              <section
                key={section._id}
                className="rounded-xl bg-white p-7 shadow-sm"
              >
                <h2
                  className="mb-3 text-xl font-bold"
                  style={{ color: primaryColor }}
                >
                  {section.title}
                </h2>

                <p className="whitespace-pre-wrap text-slate-600">
                  {section.content}
                </p>

                {section.items?.map((item, index) => (
                  <p
                    key={index}
                    className="mt-2 text-slate-600"
                  >
                    {typeof item === 'string'
                      ? item
                      : item.title || ''}
                  </p>
                ))}
              </section>
            ))}
        </div>

        <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-2xl font-bold">
            Register Now
          </h2>

          <p className="mb-6 text-sm text-slate-500">
            Reserve your free ticket.
          </p>

          {noTicketsAvailable ? (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              Sorry, all tickets are currently sold out.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Ticket Category
                </label>

                <select
                  required
                  value={ticketCategoryId}
                  onChange={(e) =>
                    setTicketCategoryId(e.target.value)
                  }
                  className="w-full rounded-lg border p-3"
                >
                  {tickets.map((ticket) => (
                    <option
                      key={ticket.id}
                      value={ticket.id}
                      disabled={ticket.remaining <= 0}
                    >
                      {ticket.name} – {ticket.remaining} seats left
                    </option>
                  ))}
                </select>
              </div>

              {registrationFields.map((field) => (
                <div key={field._id || field.name}>
                  <label className="mb-2 block text-sm font-medium">
                    {field.label}
                    {field.required && ' *'}
                  </label>

                  {renderField(field)}
                </div>
              ))}

              {error && (
                <p className="text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={
                  submitting ||
                  !tickets.some(
                    (ticket) =>
                      ticket.id === ticketCategoryId &&
                      ticket.remaining > 0
                  )
                }
                className="w-full rounded-lg py-3 font-semibold text-white hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: primaryColor }}
              >
                {submitting
                  ? 'Registering...'
                  : 'Complete Registration'}
              </button>
            </form>
          )}
        </aside>
      </main>
    </div>
  );
}
