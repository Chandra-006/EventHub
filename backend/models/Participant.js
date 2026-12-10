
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
      default: () => `EVH-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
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
  },
  { timestamps: true }
);

export default mongoose.model('Participant', participantSchema);
