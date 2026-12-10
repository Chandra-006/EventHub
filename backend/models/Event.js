
import mongoose from 'mongoose';

// Sections, field definitions, and ticket categories are event-owned data.
const landingPageSectionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: [
        'about',
        'schedule',
        'speakers',
        'sponsors',
        'venue',
        'faqs',
        'contact',
        'custom',
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      default: '',
    },
    items: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    visible: {
      type: Boolean,
      default: true,
    },
  },
  { _id: true }
);

const registrationFieldSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: [
        'text',
        'textarea',
        'email',
        'phone',
        'number',
        'dropdown',
        'radio',
        'checkbox',
        'date',
      ],
      required: true,
    },
    required: {
      type: Boolean,
      default: false,
    },
    options: {
      type: [String],
      default: [],
    },
  },
  { _id: true }
);

const ticketCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    eventDate: {
      type: Date,
      required: true,
    },

    startTime: {
      type: String,
      required: true,
    },

    endTime: {
      type: String,
      required: true,
    },

    venue: {
      type: String,
      required: true,
    },

    eventType: {
      type: String,
      enum: ['online', 'offline'],
      default: 'offline',
    },

    organizerName: String,
    contactEmail: String,
    contactPhone: String,

    bannerImage: {
      type: String,
      default: '',
    },

    logoImage: {
      type: String,
      default: '',
    },

    landingPage: {
      sections: {
        type: [landingPageSectionSchema],
        default: [],
      },
      primaryColor: {
        type: String,
        default: '#4f46e5',
      },
    },

    registrationFields: {
      type: [registrationFieldSchema],
      default: [],
    },

    ticketCategories: {
      type: [ticketCategorySchema],
      default: [],
    },

    registrationDeadline: Date,

    status: {
      type: String,
      enum: ['draft', 'published', 'closed', 'cancelled'],
      default: 'draft',
    },
  },
  {
    timestamps: true,
  }
);

const Event = mongoose.model('Event', eventSchema);

export default Event;
