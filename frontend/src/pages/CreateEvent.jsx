
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

export default function CreateEvent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Technology',
    eventDate: '',
    startTime: '',
    endTime: '',
    venue: '',
    eventType: 'offline',
    organizerName: '',
    contactEmail: '',
    contactPhone: '',
    ticketCategories: [
      { name: 'General', quantity: 100 },
    ],
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const updateTicket = (index, field, value) => {
    const updated = [...form.ticketCategories];
    updated[index][field] = value;

    setForm({ ...form, ticketCategories: updated });
  };

  const addTicket = () => {
    setForm({
      ...form,
      ticketCategories: [
        ...form.ticketCategories,
        { name: '', quantity: 50 },
      ],
    });
  };

  const removeTicket = (index) => {
    setForm({
      ...form,
      ticketCategories: form.ticketCategories.filter(
        (_, i) => i !== index
      ),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/events', {
        ...form,
        ticketCategories: form.ticketCategories.map((ticket) => ({
          ...ticket,
          quantity: Number(ticket.quantity),
        })),
        registrationFields: [
          {
            name: 'fullName',
            label: 'Full Name',
            type: 'text',
            required: true,
          },
          {
            name: 'email',
            label: 'Email Address',
            type: 'email',
            required: true,
          },
          {
            name: 'phone',
            label: 'Phone Number',
            type: 'phone',
            required: true,
          },
        ],
      });

      navigate('/events');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to create event.'
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500';

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="min-w-0 flex-1 p-8">
        <button
          onClick={() => navigate('/dashboard')}
          className="mb-5 flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="mb-7">
          <h1 className="text-3xl font-bold text-slate-900">
            Create New Event
          </h1>
          <p className="mt-2 text-slate-500">
            Add event details and configure free ticket categories.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="max-w-4xl space-y-7">
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold">Basic Information</h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Event Name *
                </label>
                <input
                  name="title"
                  required
                  value={form.title}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter event name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Description *
                </label>
                <textarea
                  name="description"
                  required
                  rows="4"
                  value={form.description}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Describe your event..."
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option>Technology</option>
                    <option>Education</option>
                    <option>Business</option>
                    <option>Music</option>
                    <option>Sports</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Event Type *
                  </label>
                  <select
                    name="eventType"
                    value={form.eventType}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="offline">Offline</option>
                    <option value="online">Online</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold">Date & Location</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Event Date *
                </label>
                <input
                  type="date"
                  name="eventDate"
                  required
                  min={new Date().toISOString().split('T')[0]}
                  value={form.eventDate}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Venue / Location *
                </label>
                <input
                  name="venue"
                  required
                  value={form.venue}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Enter venue or meeting link"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Start Time *
                </label>
                <input
                  type="time"
                  name="startTime"
                  required
                  value={form.startTime}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  End Time *
                </label>
                <input
                  type="time"
                  name="endTime"
                  required
                  value={form.endTime}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold">Organizer Details</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <input
                name="organizerName"
                value={form.organizerName}
                onChange={handleChange}
                className={inputClass}
                placeholder="Organizer name"
              />
              <input
                type="email"
                name="contactEmail"
                value={form.contactEmail}
                onChange={handleChange}
                className={inputClass}
                placeholder="Contact email"
              />
              <input
                type="tel"
                name="contactPhone"
                value={form.contactPhone}
                onChange={handleChange}
                className={inputClass}
                placeholder="Contact phone"
              />
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Ticket Categories</h2>
                <p className="mt-1 text-sm text-slate-500">
                  All tickets are free.
                </p>
              </div>

              <button
                type="button"
                onClick={addTicket}
                className="flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600"
              >
                <Plus size={17} /> Add Ticket
              </button>
            </div>

            {form.ticketCategories.map((ticket, index) => (
              <div
                key={index}
                className="mb-4 grid gap-3 rounded-lg border border-slate-200 p-4 md:grid-cols-[1fr_160px_auto]"
              >
                <input
                  required
                  value={ticket.name}
                  onChange={(e) =>
                    updateTicket(index, 'name', e.target.value)
                  }
                  className={inputClass}
                  placeholder="Ticket name"
                />

                <input
                  required
                  type="number"
                  min="1"
                  value={ticket.quantity}
                  onChange={(e) =>
                    updateTicket(index, 'quantity', e.target.value)
                  }
                  className={inputClass}
                  placeholder="Quantity"
                />

                <button
                  type="button"
                  disabled={form.ticketCategories.length === 1}
                  onClick={() => removeTicket(index)}
                  className="rounded-lg p-3 text-red-500 hover:bg-red-50 disabled:opacity-30"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </section>

          {error && (
            <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-4 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? 'Creating Event...' : 'Create Event'}
          </button>
        </form>
      </main>
    </div>
  );
}
