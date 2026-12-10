
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Plus, Trash2, Eye, EyeOff,
  Palette, ChevronUp, ChevronDown
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';

const sectionTypes = [
  { type: 'about', title: 'About the Event' },
  { type: 'schedule', title: 'Event Schedule' },
  { type: 'speakers', title: 'Speakers' },
  { type: 'sponsors', title: 'Sponsors' },
  { type: 'venue', title: 'Venue Details' },
  { type: 'faqs', title: 'Frequently Asked Questions' },
  { type: 'contact', title: 'Contact Information' },
  { type: 'custom', title: 'Custom Section' },
];

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [sections, setSections] = useState([]);
  const [registrationFields, setRegistrationFields] = useState([]);
  const [primaryColor, setPrimaryColor] = useState('#4f46e5');
  const [activeTab, setActiveTab] = useState('details');
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500';

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await api.get(`/events/${id}`);
        const event = data.event;

        setForm({
          title: event.title || '',
          description: event.description || '',
          category: event.category || 'Technology',
          eventDate: event.eventDate
            ? new Date(event.eventDate).toISOString().slice(0, 10)
            : '',
          startTime: event.startTime || '',
          endTime: event.endTime || '',
          venue: event.venue || '',
          eventType: event.eventType || 'offline',
          organizerName: event.organizerName || '',
          contactEmail: event.contactEmail || '',
          contactPhone: event.contactPhone || '',
          bannerImage: event.bannerImage || '',
          logoImage: event.logoImage || '',
          registrationDeadline: event.registrationDeadline
            ? new Date(event.registrationDeadline).toISOString().slice(0, 10)
            : '',
          ticketCategories: (event.ticketCategories || []).map((ticket) => ({
            _id: ticket._id,
            name: ticket.name,
            quantity: ticket.quantity,
            registeredCount: ticket.registeredCount || 0,
          })),
        });

        setSections(
          (event.landingPage?.sections || []).map((section) => ({
            _id: section._id,
            type: section.type,
            title: section.title || '',
            content: section.content || '',
            items: (section.items || []).map((item) =>
              typeof item === 'string' ? item : item.title || ''
            ),
            visible: section.visible !== false,
          }))
        );

        setRegistrationFields(
          (event.registrationFields || []).map((field) => ({
            _id: field._id,
            name: field.name,
            label: field.label || '',
            type: field.type || 'text',
            required: Boolean(field.required),
            options: field.options || [],
          }))
        );

        setPrimaryColor(event.landingPage?.primaryColor || '#4f46e5');
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load event.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const updateTicket = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      ticketCategories: previous.ticketCategories.map((ticket, i) =>
        i === index ? { ...ticket, [field]: value } : ticket
      ),
    }));
  };

  const addTicket = () => {
    setForm((previous) => ({
      ...previous,
      ticketCategories: [
        ...previous.ticketCategories,
        { name: '', quantity: 50, registeredCount: 0 },
      ],
    }));
  };

  const removeTicket = (index) => {
    const ticket = form.ticketCategories[index];

    // Existing registrations point at this category, so keep it once it has been used.
    if (ticket.registeredCount > 0) {
      setError('A ticket category with registrations cannot be removed.');
      return;
    }

    setForm((previous) => ({
      ...previous,
      ticketCategories: previous.ticketCategories.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const addSection = (type) => {
    const definition = sectionTypes.find((item) => item.type === type);
    if (!definition) return;

    setSections((previous) => [
      ...previous,
      {
        type: definition.type,
        title: definition.title,
        content: '',
        items: [],
        visible: true,
      },
    ]);
  };

  const updateSection = (index, field, value) => {
    setSections((previous) =>
      previous.map((section, i) =>
        i === index ? { ...section, [field]: value } : section
      )
    );
  };

  const removeSection = (index) => {
    setSections((previous) => previous.filter((_, i) => i !== index));
  };

  const moveSection = (index, direction) => {
    const updated = [...sections];
    const target = index + direction;

    if (target < 0 || target >= updated.length) return;

    [updated[index], updated[target]] = [
      updated[target],
      updated[index],
    ];

    setSections(updated);
  };

  const addSectionItem = (index) => {
    setSections((previous) =>
      previous.map((section, i) =>
        i === index
          ? { ...section, items: [...section.items, ''] }
          : section
      )
    );
  };

  const updateSectionItem = (sectionIndex, itemIndex, value) => {
    setSections((previous) =>
      previous.map((section, i) =>
        i === sectionIndex
          ? {
              ...section,
              items: section.items.map((item, j) =>
                j === itemIndex ? value : item
              ),
            }
          : section
      )
    );
  };

  const removeSectionItem = (sectionIndex, itemIndex) => {
    setSections((previous) =>
      previous.map((section, i) =>
        i === sectionIndex
          ? {
              ...section,
              items: section.items.filter((_, j) => j !== itemIndex),
            }
          : section
      )
    );
  };

  // Dynamic registration form builder
  const defaultFieldNames = ['fullName', 'email', 'phone'];
  const fieldTypes = [
    'text', 'textarea', 'email', 'phone', 'number',
    'date', 'dropdown', 'radio', 'checkbox',
  ];

  const addRegistrationField = () => {
    setRegistrationFields((previous) => [
      ...previous,
      {
        name: `custom_${Date.now()}`,
        label: '',
        type: 'text',
        required: false,
        options: [],
      },
    ]);
  };

  const updateRegistrationField = (index, key, value) => {
    setRegistrationFields((previous) =>
      previous.map((field, i) => {
        if (i !== index) return field;

        // Default fields keep their original input type and required status.
        if (defaultFieldNames.includes(field.name) &&
            ['type', 'required'].includes(key)) {
          return field;
        }

        return { ...field, [key]: value };
      })
    );
  };

  const updateFieldLabel = (index, label) => {
    setRegistrationFields((previous) =>
      previous.map((field, i) => {
        if (i !== index) return field;

        if (defaultFieldNames.includes(field.name)) {
          return { ...field, label };
        }

        const generatedName = label
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '_')
          .replace(/^_|_$/g, '');

        return {
          ...field,
          label,
          name: generatedName || `custom_${index}`,
        };
      })
    );
  };

  const removeRegistrationField = (index) => {
    if (defaultFieldNames.includes(registrationFields[index]?.name)) {
      setError('Default name, email and phone fields cannot be removed.');
      return;
    }

    setRegistrationFields((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (
      !form.title ||
      !form.description ||
      !form.category ||
      !form.eventDate ||
      !form.startTime ||
      !form.endTime ||
      !form.venue
    ) {
      setError('Please provide all required event details.');
      return;
    }

    if (
      form.ticketCategories.some(
        (ticket) =>
          !ticket.name.trim() ||
          Number(ticket.quantity) < ticket.registeredCount ||
          Number(ticket.quantity) < 1
      )
    ) {
      setError(
        'Ticket quantities must be at least the number of existing registrations.'
      );
      return;
    }

    if (
      registrationFields.some(
        (field) =>
          !field.label.trim() ||
          !field.name.trim() ||
          (['dropdown', 'radio', 'checkbox'].includes(field.type) &&
            (!field.options || field.options.length === 0))
      )
    ) {
      setError('Please provide a label and valid options for every registration field.');
      return;
    }

    const fieldNames = registrationFields.map((field) => field.name);
    if (new Set(fieldNames).size !== fieldNames.length) {
      setError('Registration field names must be unique. Please use different labels.');
      return;
    }

    setSaving(true);

    try {
      // Preserve subdocument IDs so existing registrations remain linked to their event data.
      const payload = {
        ...form,
        ticketCategories: form.ticketCategories.map((ticket) => ({
          ...(ticket._id ? { _id: ticket._id } : {}),
          name: ticket.name,
          quantity: Number(ticket.quantity),
          registeredCount: ticket.registeredCount || 0,
        })),
        registrationFields: registrationFields.map((field) => ({
          ...(field._id ? { _id: field._id } : {}),
          name: field.name,
          label: field.label.trim(),
          type: field.type,
          required: Boolean(field.required),
          options: ['dropdown', 'radio', 'checkbox'].includes(field.type)
            ? field.options || []
            : [],
        })),
        registrationDeadline: form.registrationDeadline || null,
        landingPage: {
          primaryColor,
          sections: sections.map((section) => ({
            ...(section._id ? { _id: section._id } : {}),
            type: section.type,
            title: section.title,
            content: section.content,
            items: section.items.filter((item) => item.trim()),
            visible: section.visible,
          })),
        },
      };

      await api.put(`/events/${id}`, payload);

      setSuccess('Event updated successfully!');
      setTimeout(() => navigate('/events'), 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update event.');
    } finally {
      setSaving(false);
    }
  };

  const renderPreview = () => (
    <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
      <header
        className="px-6 py-12 text-white"
        style={{
          backgroundColor: '#0f172a',
          borderBottom: `6px solid ${primaryColor}`,
        }}
      >
        <span className="rounded-full bg-white/10 px-3 py-1 text-sm">
          {form.category}
        </span>
        <h2 className="mt-5 text-3xl font-bold">
          {form.title || 'Event Title'}
        </h2>
        <p className="mt-3 text-slate-300">{form.description}</p>
        <p className="mt-5 text-sm text-slate-300">
          {form.eventDate} · {form.startTime} – {form.endTime} · {form.venue}
        </p>
      </header>

      <div className="space-y-5 p-6">
        {sections.filter((section) => section.visible).map((section, index) => (
          <section key={section._id || index} className="rounded-lg border p-5">
            <h3
              className="mb-2 text-xl font-bold"
              style={{ color: primaryColor }}
            >
              {section.title}
            </h3>
            <p className="whitespace-pre-wrap text-slate-600">
              {section.content}
            </p>
            {section.items.filter(Boolean).map((item, itemIndex) => (
              <p key={itemIndex} className="mt-2 text-slate-600">
                • {item}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );

  if (loading) {
    return <div className="p-10 text-center">Loading event...</div>;
  }

  if (!form) {
    return (
      <div className="p-10 text-center text-red-600">
        {error || 'Event not found.'}
        <button
          onClick={() => navigate('/events')}
          className="ml-3 text-indigo-600 underline"
        >
          Back to Events
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      <main className="ml-64 min-h-screen p-6 md:p-8">
        <button
          type="button"
          onClick={() => navigate('/events')}
          className="mb-5 flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={18} /> Back to Events
        </button>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Edit Event</h1>
            <p className="mt-2 text-slate-500">
              Update event information and customize your public page.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPreview(!preview)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white"
          >
            <Eye size={18} />
            {preview ? 'Back to Editor' : 'Live Preview'}
          </button>
        </div>

        {preview ? (
          <div className="max-w-5xl">{renderPreview()}</div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-5xl space-y-6">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('details')}
                className={`rounded-lg px-5 py-3 text-sm font-semibold ${
                  activeTab === 'details'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600'
                }`}
              >
                Event Details
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('builder')}
                className={`rounded-lg px-5 py-3 text-sm font-semibold ${
                  activeTab === 'builder'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600'
                }`}
              >
                Landing Page Builder
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('registration')}
                className={`rounded-lg px-5 py-3 text-sm font-semibold ${
                  activeTab === 'registration'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-slate-600'
                }`}
              >
                Registration Form Builder
              </button>
            </div>

            {activeTab === 'details' && (
              <>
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
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          Category
                        </label>
                        <select
                          name="category"
                          value={form.category}
                          onChange={handleChange}
                          className={inputClass}
                        >
                          {['Technology', 'Education', 'Business', 'Music', 'Sports', 'Other'].map((item) => (
                            <option key={item}>{item}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium">
                          Event Type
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
                    {[
                      { label: 'Event Date', name: 'eventDate', type: 'date' },
                      { label: 'Venue', name: 'venue', type: 'text' },
                      { label: 'Start Time', name: 'startTime', type: 'time' },
                      { label: 'End Time', name: 'endTime', type: 'time' },
                    ].map((field) => (
                      <div key={field.name}>
                        <label className="mb-2 block text-sm font-medium">
                          {field.label} *
                        </label>
                        <input
                          type={field.type}
                          name={field.name}
                          required
                          value={form[field.name]}
                          onChange={handleChange}
                          className={inputClass}
                        />
                      </div>
                    ))}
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
                  <h2 className="mb-2 text-xl font-bold">Ticket Categories</h2>
                  <p className="mb-5 text-sm text-slate-500">
                    Existing registrations are preserved. Ticket quantity cannot be reduced below the registered count.
                  </p>

                  {form.ticketCategories.map((ticket, index) => (
                    <div
                      key={ticket._id || index}
                      className="mb-4 grid gap-3 rounded-lg border p-4 md:grid-cols-[1fr_130px_120px_auto]"
                    >
                      <input
                        required
                        value={ticket.name}
                        onChange={(e) => updateTicket(index, 'name', e.target.value)}
                        className={inputClass}
                        placeholder="Ticket name"
                      />
                      <input
                        type="number"
                        min={Math.max(1, ticket.registeredCount)}
                        required
                        value={ticket.quantity}
                        onChange={(e) => updateTicket(index, 'quantity', e.target.value)}
                        className={inputClass}
                        aria-label="Ticket quantity"
                      />
                      <div className="flex items-center text-sm text-slate-500">
                        Registered: {ticket.registeredCount}
                      </div>
                      <button
                        type="button"
                        disabled={ticket.registeredCount > 0 || form.ticketCategories.length === 1}
                        onClick={() => removeTicket(index)}
                        className="rounded-lg p-3 text-red-500 hover:bg-red-50 disabled:opacity-30"
                        title="Remove ticket category"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={addTicket}
                    className="flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600"
                  >
                    <Plus size={17} /> Add Ticket
                  </button>
                </section>
              </>
            )}

            {activeTab === 'builder' && (
              <>
                <section className="rounded-xl bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <Palette className="text-indigo-600" />
                    <h2 className="text-xl font-bold">Theme Customization</h2>
                  </div>

                  <label className="mb-3 block text-sm font-medium">
                    Primary Theme Color
                  </label>

                  <div className="flex flex-wrap items-center gap-4">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-12 w-16 cursor-pointer rounded border"
                    />
                    <input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="max-w-40 rounded-lg border px-3 py-2"
                    />
                    {['#4f46e5', '#0f766e', '#db2777', '#ea580c', '#2563eb'].map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setPrimaryColor(color)}
                        className="h-8 w-8 rounded-full border-2 border-white shadow"
                        style={{ backgroundColor: color }}
                        aria-label={`Choose ${color}`}
                      />
                    ))}
                  </div>
                </section>

                <section className="rounded-xl bg-white p-6 shadow-sm">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">Landing Page Sections</h2>
                      <p className="mt-1 text-sm text-slate-500">
                        Edit, reorder, show or hide your public page sections.
                      </p>
                    </div>

                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) addSection(e.target.value);
                        e.target.value = '';
                      }}
                      className="rounded-lg border px-3 py-2"
                    >
                      <option value="" disabled>+ Add Section</option>
                      {sectionTypes.map((item) => (
                        <option key={item.type} value={item.type}>
                          {item.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-4">
                    {sections.map((section, index) => (
                      <div
                        key={section._id || `${section.type}-${index}`}
                        className="rounded-xl border p-5"
                      >
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <span className="font-semibold capitalize">
                            {section.type} Section
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => moveSection(index, -1)}
                              disabled={index === 0}
                              className="rounded p-2 hover:bg-slate-100 disabled:opacity-30"
                            >
                              <ChevronUp size={18} />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveSection(index, 1)}
                              disabled={index === sections.length - 1}
                              className="rounded p-2 hover:bg-slate-100 disabled:opacity-30"
                            >
                              <ChevronDown size={18} />
                            </button>
                            <button
                              type="button"
                              onClick={() => updateSection(index, 'visible', !section.visible)}
                              className="rounded p-2 text-indigo-600 hover:bg-indigo-50"
                            >
                              {section.visible ? <Eye size={18} /> : <EyeOff size={18} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeSection(index)}
                              className="rounded p-2 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <input
                            value={section.title}
                            onChange={(e) => updateSection(index, 'title', e.target.value)}
                            className={inputClass}
                            placeholder="Section title"
                          />
                          <textarea
                            rows="3"
                            value={section.content}
                            onChange={(e) => updateSection(index, 'content', e.target.value)}
                            className={inputClass}
                            placeholder="Section description"
                          />

                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <label className="text-sm font-medium">Section Items</label>
                              <button
                                type="button"
                                onClick={() => addSectionItem(index)}
                                className="text-sm font-semibold text-indigo-600"
                              >
                                + Add Item
                              </button>
                            </div>

                            {section.items.map((item, itemIndex) => (
                              <div key={itemIndex} className="mb-2 flex gap-2">
                                <input
                                  value={item}
                                  onChange={(e) => updateSectionItem(index, itemIndex, e.target.value)}
                                  className={inputClass}
                                  placeholder="Enter item"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeSectionItem(index, itemIndex)}
                                  className="rounded-lg p-3 text-red-500 hover:bg-red-50"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {!section.visible && (
                          <p className="mt-3 text-xs text-amber-600">
                            This section is hidden from the public page.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              </>
            )}

            {activeTab === 'registration' && (
              <section className="rounded-xl bg-white p-6 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold">Registration Form Builder</h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Edit the information collected from event participants.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={addRegistrationField}
                    className="flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600"
                  >
                    <Plus size={17} /> Add Field
                  </button>
                </div>

                <div className="space-y-4">
                  {registrationFields.map((field, index) => {
                    const isDefaultField = defaultFieldNames.includes(field.name);

                    return (
                      <div key={field._id || field.name} className="rounded-xl border p-5">
                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-medium">
                              Field Label
                            </label>
                            <input
                              value={field.label}
                              onChange={(e) => updateFieldLabel(index, e.target.value)}
                              required
                              className={inputClass}
                              placeholder="Example: Company Name"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-medium">
                              Field Type
                            </label>
                            <select
                              value={field.type}
                              disabled={isDefaultField}
                              onChange={(e) => {
                                const type = e.target.value;
                                updateRegistrationField(index, 'type', type);
                                if (!['dropdown', 'radio', 'checkbox'].includes(type)) {
                                  updateRegistrationField(index, 'options', []);
                                }
                              }}
                              className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500`}
                            >
                              {fieldTypes.map((type) => (
                                <option key={type} value={type}>
                                  {type.charAt(0).toUpperCase() + type.slice(1)}
                                </option>
                              ))}
                            </select>
                            {isDefaultField && (
                              <p className="mt-1 text-xs text-slate-500">
                                Default field type is fixed.
                              </p>
                            )}
                          </div>
                        </div>

                        {['dropdown', 'radio', 'checkbox'].includes(field.type) && (
                          <div className="mt-4">
                            <label className="mb-2 block text-sm font-medium">
                              Options (one per line)
                            </label>
                            <textarea
                              rows="3"
                              value={(field.options || []).join('\n')}
                              onChange={(e) =>
                                updateRegistrationField(
                                  index,
                                  'options',
                                  [...new Set(
                                    e.target.value
                                      .split('\n')
                                      .map((option) => option.trim())
                                      .filter(Boolean)
                                  )]
                                )
                              }
                              className={inputClass}
                              placeholder={'Option 1\nOption 2\nOption 3'}
                            />
                          </div>
                        )}

                        <div className="mt-4 flex items-center justify-between">
                          <label className="flex items-center gap-2 text-sm text-slate-600">
                            <input
                              type="checkbox"
                              checked={field.required}
                              disabled={isDefaultField}
                              onChange={(e) =>
                                updateRegistrationField(index, 'required', e.target.checked)
                              }
                              className="disabled:cursor-not-allowed"
                            />
                            {isDefaultField ? 'Required field (mandatory)' : 'Required field'}
                          </label>

                          <button
                            type="button"
                            disabled={isDefaultField}
                            onClick={() => removeRegistrationField(index)}
                            className="flex items-center gap-2 rounded-lg p-2 text-sm text-red-500 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Trash2 size={17} /> Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
                {error}
              </p>
            )}

            {success && (
              <p className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full rounded-lg bg-indigo-600 py-4 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving Changes...' : 'Save Event Changes'}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
