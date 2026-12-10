
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import { CalendarDays, MapPin, Clock, CheckCircle } from 'lucide-react';

export default function PublicEvent() {
  const { slug } = useParams();
  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [responses, setResponses] = useState({});
  const [ticketCategoryId, setTicketCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [registration, setRegistration] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/participants/public/${slug}`);
        setEvent(data.event);
        setTickets(data.remainingTickets);
        if (data.remainingTickets.length) {
          setTicketCategoryId(data.remainingTickets[0].id);
        }
      } catch {
        setError('Event not found or unavailable.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const { data } = await api.post(
        `/participants/public/${slug}/register`,
        { ticketCategoryId, responses }
      );

      setRegistration(data.registrationId);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const updateResponse = (name, value) => {
    setResponses((previous) => ({ ...previous, [name]: value }));
  };

  if (loading) {
    return <div className="p-10 text-center">Loading event...</div>;
  }

  if (registration) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-5">
        <div className="w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow">
          <CheckCircle className="mx-auto mb-4 text-green-500" size={60} />
          <h1 className="text-3xl font-bold">Registration Successful!</h1>
          <p className="mt-3 text-slate-500">
            Thank you for registering for {event.title}.
          </p>
          <p className="mt-5 rounded-lg bg-indigo-50 p-4 font-semibold text-indigo-700">
            Registration ID: {registration}
          </p>
        </div>
      </div>
    );
  }

  if (!event) {
    return <div className="p-10 text-center text-red-600">{error}</div>;
  }

  const sections = event.landingPage?.sections || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <header
        className="bg-slate-950 px-6 py-16 text-white"
        style={{
          borderBottom: `5px solid ${event.landingPage?.primaryColor || '#4f46e5'}`,
        }}
      >
        <div className="mx-auto max-w-5xl">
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
            <span><CalendarDays className="mr-2 inline" size={18} />
              {new Date(event.eventDate).toLocaleDateString()}
            </span>
            <span><Clock className="mr-2 inline" size={18} />
              {event.startTime} – {event.endTime}
            </span>
            <span><MapPin className="mr-2 inline" size={18} />
              {event.venue}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-5 py-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="rounded-xl bg-white p-7 shadow-sm">
            <h2 className="mb-3 text-2xl font-bold">About the Event</h2>
            <p className="leading-7 text-slate-600">{event.description}</p>
          </section>

          {sections.filter((section) => section.visible).map((section) => (
            <section key={section._id} className="rounded-xl bg-white p-7 shadow-sm">
              <h2 className="mb-3 text-xl font-bold">{section.title}</h2>
              <p className="whitespace-pre-wrap text-slate-600">
                {section.content}
              </p>
              {section.items?.map((item, index) => (
                <p key={index} className="mt-2 text-slate-600">
                  {typeof item === 'string' ? item : item.title || JSON.stringify(item)}
                </p>
              ))}
            </section>
          ))}
        </div>

        <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-2xl font-bold">Register Now</h2>
          <p className="mb-6 text-sm text-slate-500">
            Reserve your free ticket.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Ticket Category
              </label>
              <select
                required
                value={ticketCategoryId}
                onChange={(e) => setTicketCategoryId(e.target.value)}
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

            {event.registrationFields.map((field) => (
              <div key={field._id}>
                <label className="mb-2 block text-sm font-medium">
                  {field.label} {field.required && '*'}
                </label>

                {field.type === 'textarea' ? (
                  <textarea
                    required={field.required}
                    onChange={(e) => updateResponse(field.name, e.target.value)}
                    className="w-full rounded-lg border p-3"
                  />
                ) : ['dropdown', 'radio'].includes(field.type) ? (
                  <select
                    required={field.required}
                    onChange={(e) => updateResponse(field.name, e.target.value)}
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="">Select an option</option>
                    {field.options.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={
                      ['text', 'email', 'phone', 'number', 'date'].includes(field.type)
                        ? field.type === 'phone' ? 'tel' : field.type
                        : 'text'
                    }
                    required={field.required}
                    onChange={(e) => updateResponse(field.name, e.target.value)}
                    className="w-full rounded-lg border p-3"
                  />
                )}
              </div>
            ))}

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={submitting || !tickets.some((t) => t.id === ticketCategoryId && t.remaining > 0)}
              className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Registering...' : 'Complete Registration'}
            </button>
          </form>
        </aside>
      </main>
    </div>
  );
}
