
import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Participant from '../models/Participant.js';

// Helper: check whether a field value is empty
const isEmptyValue = (value) => {
  if (value === undefined || value === null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  return false;
};

// Helper: validate and sanitize registration responses
const validateRegistrationResponses = (fields, responses) => {
  if (
    !responses ||
    typeof responses !== 'object' ||
    Array.isArray(responses)
  ) {
    return {
      valid: false,
      message: 'Please provide valid registration details.',
    };
  }

  const allowedNames = fields.map((field) => field.name);
  const submittedNames = Object.keys(responses);

  // Reject fields not configured by the organizer rather than persisting arbitrary input.
  const unknownFields = submittedNames.filter(
    (name) => !allowedNames.includes(name)
  );

  if (unknownFields.length > 0) {
    return {
      valid: false,
      message: 'Invalid registration fields submitted.',
    };
  }

  const validatedResponses = {};

  for (const field of fields) {
    const value = responses[field.name];
    const empty = isEmptyValue(value);

    if (field.required && empty) {
      return {
        valid: false,
        message: `${field.label} is required.`,
      };
    }

    if (empty) continue;

    if (
      ['text', 'textarea', 'email', 'phone', 'date'].includes(field.type)
    ) {
      if (typeof value !== 'string') {
        return {
          valid: false,
          message: `Invalid value for ${field.label}.`,
        };
      }

      const cleanValue = value.trim();

      if (
        field.type === 'email' &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanValue)
      ) {
        return {
          valid: false,
          message: `Please enter a valid ${field.label}.`,
        };
      }

      if (
        field.type === 'date' &&
        Number.isNaN(Date.parse(cleanValue))
      ) {
        return {
          valid: false,
          message: `Please enter a valid date for ${field.label}.`,
        };
      }

      validatedResponses[field.name] = cleanValue;
      continue;
    }

    if (field.type === 'number') {
      if (!Number.isFinite(Number(value))) {
        return {
          valid: false,
          message: `Please enter a valid number for ${field.label}.`,
        };
      }

      validatedResponses[field.name] = String(value);
      continue;
    }

    if (['dropdown', 'radio'].includes(field.type)) {
      const options = field.options || [];

      if (
        typeof value !== 'string' ||
        !options.includes(value)
      ) {
        return {
          valid: false,
          message: `Please select a valid option for ${field.label}.`,
        };
      }

      validatedResponses[field.name] = value;
      continue;
    }

    if (field.type === 'checkbox') {
      const options = field.options || [];

      if (
        !Array.isArray(value) ||
        !value.every(
          (item) => typeof item === 'string' && options.includes(item)
        ) ||
        new Set(value).size !== value.length
      ) {
        return {
          valid: false,
          message: `Please select valid options for ${field.label}.`,
        };
      }

      validatedResponses[field.name] = value;
      continue;
    }

    return {
      valid: false,
      message: `Unsupported field type for ${field.label}.`,
    };
  }

  return {
    valid: true,
    responses: validatedResponses,
  };
};

// Public list of published events across all organizations
export const getPublicEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: 'published' })
      .select(
        'title slug description category eventDate startTime endTime venue eventType bannerImage organizerName'
      )
      .populate('organization', 'organizationName')
      .sort({ eventDate: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error('Get public events error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch events.',
    });
  }
};

// Public event details
export const getPublicEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      slug: req.params.slug,
      status: 'published',
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const remainingTickets = event.ticketCategories.map((ticket) => ({
      id: ticket._id,
      name: ticket.name,
      quantity: ticket.quantity,
      remaining: Math.max(
        0,
        ticket.quantity - ticket.registeredCount
      ),
    }));

    return res.json({
      success: true,
      event,
      remainingTickets,
    });
  } catch (error) {
    console.error('Get public event error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch event.',
    });
  }
};

// Public participant registration
export const registerParticipant = async (req, res) => {
  try {
    const { ticketCategoryId, responses } = req.body;

    if (!ticketCategoryId || responses === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Ticket category and registration details are required.',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(ticketCategoryId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket category.',
      });
    }

    const event = await Event.findOne({
      slug: req.params.slug,
      status: 'published',
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found or registration unavailable.',
      });
    }

    if (
      event.registrationDeadline &&
      new Date() > new Date(event.registrationDeadline)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Registration deadline has passed.',
      });
    }

    const ticket = event.ticketCategories.id(ticketCategoryId);

    if (!ticket) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket category.',
      });
    }

    if (ticket.registeredCount >= ticket.quantity) {
      return res.status(400).json({
        success: false,
        message: 'This ticket category is sold out.',
      });
    }

    // Capacity is checked from the loaded event before the participant and count are saved.
    // This is not an atomic reservation, so simultaneous requests can still race.
    const validation = validateRegistrationResponses(
      event.registrationFields || [],
      responses
    );

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    // Create participant with automatic QR token
    const participant = await Participant.create({
      event: event._id,
      organization: event.organization,
      ticketCategory: ticket._id,
      responses: validation.responses,
    });

    ticket.registeredCount += 1;
    await event.save();

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      ticket: {
        registrationId: participant.registrationId,
        ticketToken: participant.ticketToken,
        eventId: event._id,
        eventName: event.title,
        ticketCategory: ticket.name,
        participantName:
          validation.responses.fullName ||
          validation.responses.name ||
          'Participant',
      },
      participant: {
        _id: participant._id,
        registrationId: participant.registrationId,
      },
    });
  } catch (error) {
    console.error('Participant registration error:', error);

    return res.status(500).json({
      success: false,
      message: 'Registration failed.',
    });
  }
};

// Organizer participant list
export const getEventParticipants = async (req, res) => {
  try {
    const { eventId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event ID.',
      });
    }

    const event = await Event.findOne({
      _id: eventId,
      organization: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    const participants = await Participant.find({
      event: event._id,
      organization: req.organization._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    const formattedParticipants = participants.map((participant) => {
      const ticket = event.ticketCategories.id(
        participant.ticketCategory?.toString()
      );

      return {
        ...participant,
        ticketCategoryName: ticket?.name || 'Unknown',
      };
    });

    return res.status(200).json({
      success: true,
      count: formattedParticipants.length,
      participants: formattedParticipants,
    });
  } catch (error) {
    console.error('Get participants error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch participants.',
    });
  }
};

// Organizer: verify QR ticket and check in participant
export const verifyAndCheckInParticipant = async (req, res) => {
  try {
    const { ticketToken } = req.body;

    if (!ticketToken || typeof ticketToken !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'A valid ticket token is required.',
      });
    }

    // Atomically check in only if the ticket has not been used.
    const participant = await Participant.findOneAndUpdate(
      {
        ticketToken,
        organization: req.organization._id,
        isCheckedIn: false,
      },
      {
        $set: {
          isCheckedIn: true,
          checkedInAt: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    ).lean();

    if (!participant) {
      const existingParticipant = await Participant.findOne({
        ticketToken,
        organization: req.organization._id,
      }).lean();

      if (!existingParticipant) {
        return res.status(404).json({
          success: false,
          message: 'Invalid ticket or ticket does not belong to your organization.',
        });
      }

      return res.status(409).json({
        success: false,
        alreadyCheckedIn: true,
        message: 'This ticket has already been checked in.',
        checkedInAt: existingParticipant.checkedInAt,
        registrationId: existingParticipant.registrationId,
      });
    }

    const event = await Event.findOne({
      _id: participant.event,
      organization: req.organization._id,
    });

    const ticket = event?.ticketCategories.id(
      participant.ticketCategory?.toString()
    );

    const responses =
      participant.responses instanceof Map
        ? Object.fromEntries(participant.responses)
        : participant.responses || {};

    return res.status(200).json({
      success: true,
      message: 'Ticket verified. Participant checked in successfully.',
      participant: {
        registrationId: participant.registrationId,
        participantName:
          responses.fullName ||
          responses.name ||
          'Participant',
        email: responses.email || '—',
        ticketCategory: ticket?.name || 'Unknown',
        eventName: event?.title || 'Unknown Event',
        checkedInAt: participant.checkedInAt,
      },
    });
  } catch (error) {
    console.error('Ticket verification error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to verify ticket.',
    });
  }
};
