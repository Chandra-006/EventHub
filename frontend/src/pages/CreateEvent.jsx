
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

const defaultFields = [
  { name: 'fullName', label: 'Full Name', type: 'text', required: true, options: [] },
  { name: 'email', label: 'Email Address', type: 'email', required: true, options: [] },
  { name: 'phone', label: 'Phone Number', type: 'phone', required: true, options: [] },
];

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
    ticketCategories: [{ name: 'General', quantity: 100 }],
  });

  const [primaryColor, setPrimaryColor] = useState('#4f46e5');

  const [sections, setSections] = useState([
    {
      type: 'schedule',
      title: 'Event Schedule',
      content: '',
      items: [],
      visible: true,
    },
    {
      type: 'speakers',
      title: 'Speakers',
      content: '',
      items: [],
      visible: true,
    },
    {
      type: 'faqs',
      title: 'Frequently Asked Questions',
      content: '',
      items: [],
      visible: true,
    },
  ]);

  const [registrationFields, setRegistrationFields] = useState(defaultFields);
  const [activeTab, setActiveTab] = useState('details');
  const [preview, setPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500';

  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // Ticket categories
  const addTicket = () => {
    setForm((previous) => ({
      ...previous,
      ticketCategories: [
        ...previous.ticketCategories,
        { name: '', quantity: 50 },
      ],
    }));
  };

  const updateTicket = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      ticketCategories: previous.ticketCategories.map((ticket, i) =>
        i === index ? { ...ticket, [field]: value } : ticket
      ),
    }));
  };

  const removeTicket = (index) => {
    setForm((previous) => ({
      ...previous,
      ticketCategories: previous.ticketCategories.filter(
        (_, i) => i !== index
      ),
    }));
  };

  // Landing page sections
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
    setSections((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const moveSection = (index, direction) => {
    // The builder uses explicit up/down actions to keep the saved public order.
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

  // Dynamic registration form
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
      previous.map((field, i) =>
        i === index ? { ...field, [key]: value } : field
      )
    );
  };

  const updateFieldLabel = (index, label) => {
    const field = registrationFields[index];

    const generatedName = label
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    setRegistrationFields((previous) =>
      previous.map((item, i) =>
        i === index
          ? {
              ...item,
              label,
              name: ['fullName', 'email', 'phone'].includes(field.name)
                ? field.name
                : generatedName || `custom_${index}`,
            }
          : item
      )
    );
  };

  const removeRegistrationField = (index) => {
    if (['fullName', 'email', 'phone'].includes(registrationFields[index].name)) {
      setError('Default name, email and phone fields cannot be removed.');
      return;
    }

    setRegistrationFields((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  // Create event
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.category ||
      !form.eventDate ||
      !form.startTime ||
      !form.endTime ||
      !form.venue.trim()
    ) {
      setError('Please provide all required event details.');
      return;
    }

    if (
      form.ticketCategories.length === 0 ||
      form.ticketCategories.some(
        (ticket) => !ticket.name.trim() || Number(ticket.quantity) < 1
      )
    ) {
      setError('Please provide valid ticket categories and quantities.');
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

    const names = registrationFields.map((field) => field.name);

    if (new Set(names).size !== names.length) {
      setError('Registration field names must be unique. Please use different labels.');
      return;
    }

    setLoading(true);

    try {
      // Convert numeric inputs and trim empty section items before sending the event document.
      await api.post('/events', {
        ...form,

        ticketCategories: form.ticketCategories.map((ticket) => ({
          ...ticket,
          quantity: Number(ticket.quantity),
        })),

        registrationFields: registrationFields.map((field) => ({
          ...field,
          options: field.options || [],
        })),

        landingPage: {
          primaryColor,
          sections: sections.map((section) => ({
            ...section,
            items: section.items.filter((item) => item.trim()),
          })),
        },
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

  // Preview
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
          {form.title || 'Your Event Title'}
        </h2>

        <p className="mt-3 text-slate-300">
          {form.description || 'Your event description will appear here.'}
        </p>

        <p className="mt-5 text-sm text-slate-300">
          {form.eventDate || 'Event date'} · {form.startTime || 'Start time'} – {form.endTime || 'End time'} · {form.venue || 'Venue'}
        </p>
      </header>

      <div className="space-y-5 p-6">
        {sections.filter((section) => section.visible).map((section, index) => (
          <section key={index} className="rounded-lg border p-5">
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

        <section className="rounded-lg border p-5">
          <h3 className="mb-4 text-xl font-bold">Registration Form Preview</h3>

          {registrationFields.map((field) => (
            <div key={field.name} className="mb-3">
              <label className="mb-1 block text-sm font-medium">
                {field.label || 'Untitled Field'}
                {field.required ? ' *' : ''}
              </label>
              <div className="rounded-lg border border-slate-200 p-3 text-sm text-slate-400">
                {field.type} field
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar />

      <main className="ml-64 min-h-screen p-6 md:p-8">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="mb-5 flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Create New Event
            </h1>
            <p className="mt-2 text-slate-500">
              Create your event, customize its page and registration form.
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
          <div className="max-w-5xl">
            {renderPreview()}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-5xl space-y-6">
            <div className="flex flex-wrap gap-2">
              {[
                ['details', 'Event Details'],
                ['builder', 'Landing Page Builder'],
                ['registration', 'Registration Form Builder'],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setActiveTab(value)}
                  className={`rounded-lg px-5 py-3 text-sm font-semibold ${
                    activeTab === value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-white text-slate-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {activeTab === 'details' && (
              <>
                <section className="rounded-xl bg-white p-6 shadow-sm">
                  <h2 className="mb-5 text-xl font-bold">Basic Information</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="mb-2 block text-sm font-medium">Event Name *</label>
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
                      <label className="mb-2 block text-sm font-medium">Description *</label>
                      <textarea
                        name="description"
                        required
                        rows="4"
                        value={form.description}
                        onChange={handleChange}
                        className={inputClass}
                        placeholder="Describe your event"
                      />
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-medium">Category</label>
                        <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
                          {['Technology', 'Education', 'Business', 'Music', 'Sports', 'Other'].map((item) => (
                            <option key={item}>{item}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-medium">Event Type</label>
                        <select name="eventType" value={form.eventType} onChange={handleChange} className={inputClass}>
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
                        <label className="mb-2 block text-sm font-medium">{field.label} *</label>
                        <input
                          type={field.type}
                          name={field.name}
                          required
                          min={field.type === 'date' ? new Date().toISOString().split('T')[0] : undefined}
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
                    <input name="organizerName" value={form.organizerName} onChange={handleChange} className={inputClass} placeholder="Organizer name" />
                    <input type="email" name="contactEmail" value={form.contactEmail} onChange={handleChange} className={inputClass} placeholder="Contact email" />
                    <input type="tel" name="contactPhone" value={form.contactPhone} onChange={handleChange} className={inputClass} placeholder="Contact phone" />
                  </div>
                </section>

                <section className="rounded-xl bg-white p-6 shadow-sm">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">Ticket Categories</h2>
                      <p className="mt-1 text-sm text-slate-500">All tickets are free.</p>
                    </div>

                    <button type="button" onClick={addTicket} className="flex items-center gap-2 rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600">
                      <Plus size={17} /> Add Ticket
                    </button>
                  </div>

                  {form.ticketCategories.map((ticket, index) => (
                    <div key={index} className="mb-4 grid gap-3 rounded-lg border p-4 md:grid-cols-[1fr_160px_auto]">
                      <input
                        required
                        value={ticket.name}
                        onChange={(e) => updateTicket(index, 'name', e.target.value)}
                        className={inputClass}
                        placeholder="Ticket name"
                      />
                      <input
                        required
                        type="number"
                        min="1"
                        value={ticket.quantity}
                        onChange={(e) => updateTicket(index, 'quantity', e.target.value)}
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
              </>
            )}

            {activeTab === 'builder' && (
              <>
                <section className="rounded-xl bg-white p-6 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <Palette className="text-indigo-600" />
                    <h2 className="text-xl font-bold">Theme Customization</h2>
                  </div>

                  <label className="mb-3 block text-sm font-medium">Primary Theme Color</label>

                  <div className="flex flex-wrap items-center gap-4">
                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="h-12 w-16 cursor-pointer rounded border" />
                    <input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="max-w-40 rounded-lg border px-3 py-2" />
                    {['#4f46e5', '#0f766e', '#db2777', '#ea580c', '#2563eb'].map((color) => (
                      <button key={color} type="button" onClick={() => setPrimaryColor(color)} className="h-8 w-8 rounded-full border-2 border-white shadow" style={{ backgroundColor: color }} />
                    ))}
                  </div>
                </section>

                <section className="rounded-xl bg-white p-6 shadow-sm">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">Landing Page Sections</h2>
                      <p className="mt-1 text-sm text-slate-500">Add, edit, reorder and hide sections.</p>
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
                        <option key={item.type} value={item.type}>{item.title}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-4">
                    {sections.map((section, index) => (
                      <div key={index} className="rounded-xl border p-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                          <span className="font-semibold capitalize">{section.type} Section</span>

                          <div className="flex items-center gap-2">
                            <button type="button" onClick={() => moveSection(index, -1)} disabled={index === 0} className="rounded p-2 hover:bg-slate-100 disabled:opacity-30"><ChevronUp size={18} /></button>
                            <button type="button" onClick={() => moveSection(index, 1)} disabled={index === sections.length - 1} className="rounded p-2 hover:bg-slate-100 disabled:opacity-30"><ChevronDown size={18} /></button>
                            <button type="button" onClick={() => updateSection(index, 'visible', !section.visible)} className="rounded p-2 text-indigo-600 hover:bg-indigo-50">{section.visible ? <Eye size={18} /> : <EyeOff size={18} />}</button>
                            <button type="button" onClick={() => removeSection(index)} className="rounded p-2 text-red-500 hover:bg-red-50"><Trash2 size={18} /></button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <input value={section.title} onChange={(e) => updateSection(index, 'title', e.target.value)} className={inputClass} placeholder="Section title" />
                          <textarea rows="3" value={section.content} onChange={(e) => updateSection(index, 'content', e.target.value)} className={inputClass} placeholder="Section description" />

                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <label className="text-sm font-medium">Section Items</label>
                              <button type="button" onClick={() => addSectionItem(index)} className="text-sm font-semibold text-indigo-600">+ Add Item</button>
                            </div>

                            {section.items.map((item, itemIndex) => (
                              <div key={itemIndex} className="mb-2 flex gap-2">
                                <input value={item} onChange={(e) => updateSectionItem(index, itemIndex, e.target.value)} className={inputClass} placeholder="Enter item" />
                                <button type="button" onClick={() => removeSectionItem(index, itemIndex)} className="rounded-lg p-3 text-red-500 hover:bg-red-50"><Trash2 size={18} /></button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {!section.visible && (
                          <p className="mt-3 text-xs text-amber-600">This section is hidden from the public page.</p>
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
                      Customize what information you collect from participants.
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
                  {registrationFields.map((field, index) => (
                    <div key={field.name} className="rounded-xl border p-5">
                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-sm font-medium">Field Label</label>
                          <input
                            value={field.label}
                            onChange={(e) => updateFieldLabel(index, e.target.value)}
                            required
                            className={inputClass}
                            placeholder="Example: Company Name"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium">Field Type</label>
                          <select
                            value={field.type}
                            onChange={(e) => updateRegistrationField(index, 'type', e.target.value)}
                            className={inputClass}
                          >
                            {['text', 'textarea', 'email', 'phone', 'number', 'date', 'dropdown', 'radio', 'checkbox'].map((type) => (
                              <option key={type} value={type}>
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {['dropdown', 'radio', 'checkbox'].includes(field.type) && (
                        <div className="mt-4">
                          <label className="mb-2 block text-sm font-medium">Options (one per line)</label>
                          <textarea
                            rows="3"
                            value={(field.options || []).join('\n')}
                            onChange={(e) => updateRegistrationField(index, 'options', e.target.value.split('\n').map((option) => option.trim()).filter(Boolean))}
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
                            onChange={(e) => updateRegistrationField(index, 'required', e.target.checked)}
                          />
                          Required field
                        </label>

                        <button
                          type="button"
                          disabled={['fullName', 'email', 'phone'].includes(field.name)}
                          onClick={() => removeRegistrationField(index)}
                          className="flex items-center gap-2 rounded-lg p-2 text-sm text-red-500 hover:bg-red-50 disabled:opacity-30"
                        >
                          <Trash2 size={17} /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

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
        )}
      </main>
    </div>
  );
}
