
import mongoose from 'mongoose';
import crypto from 'crypto';

const participantSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },

    organization: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },

    registrationId: {
      type: String,
      unique: true,
      default: () =>
        `EVH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    },

    // Secure unique token used for QR ticket verification
    ticketToken: {
      type: String,
      unique: true,
      default: () => crypto.randomBytes(32).toString('hex'),
    },

    ticketCategory: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    responses: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // Ticket check-in tracking
    isCheckedIn: {
      type: Boolean,
      default: false,
    },

    checkedInAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Participant', participantSchema);
