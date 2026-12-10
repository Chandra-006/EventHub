
import Event from '../models/Event.js';
import Participant from '../models/Participant.js';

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
      remaining: ticket.quantity - ticket.registeredCount,
    }));

    return res.json({
      success: true,
      event,
      remainingTickets,
    });
  } catch (error) {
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

    if (!ticketCategoryId || !responses) {
      return res.status(400).json({
        success: false,
        message: 'Ticket category and registration details are required.',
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

    // Validate configured fields
    for (const field of event.registrationFields) {
      const value = responses[field.name];

      if (field.required && (value === undefined || value === null || value === '')) {
        return res.status(400).json({
          success: false,
          message: `${field.label} is required.`,
        });
      }

      if (field.type === 'email' && value) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return res.status(400).json({
            success: false,
            message: `Please enter a valid ${field.label}.`,
          });
        }
      }
    }

    const participant = await Participant.create({
      event: event._id,
      organization: event.organization,
      ticketCategory: ticket._id,
      responses,
    });

    ticket.registeredCount += 1;
    await event.save();

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      registrationId: participant.registrationId,
      participant,
    });
  } catch (error) {
    console.error('Participant registration error:', error.message);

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
    }).sort({ createdAt: -1 }).lean();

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
