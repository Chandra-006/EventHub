
import Event from '../models/Event.js';

// Create event
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      eventDate,
      startTime,
      endTime,
      venue,
      eventType,
      organizerName,
      contactEmail,
      contactPhone,
      bannerImage,
      logoImage,
      landingPage,
      registrationFields,
      ticketCategories,
      registrationDeadline,
    } = req.body;

    if (
      !title || !description || !category ||
      !eventDate || !startTime || !endTime || !venue
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required event details.',
      });
    }

    // A timestamp suffix keeps otherwise-identical event names publicly addressable.
    const slug = `${title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;

    const event = await Event.create({
      organization: req.organization._id,
      title,
      slug,
      description,
      category,
      eventDate,
      startTime,
      endTime,
      venue,
      eventType,
      organizerName,
      contactEmail,
      contactPhone,
      bannerImage,
      logoImage,
      landingPage,
      registrationFields,
      ticketCategories,
      registrationDeadline,
    });

    return res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      event,
    });
  } catch (error) {
    console.error('Create event error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Failed to create event.',
    });
  }
};

// Get all events belonging to logged-in organization
export const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({
      organization: req.organization._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch events.',
    });
  }
};

// Get one event belonging to logged-in organization
export const getMyEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organization: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    return res.status(200).json({ success: true, event });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid event ID.',
    });
  }
};

// Update event
export const updateEvent = async (req, res) => {
  try {
    const allowedFields = [
      'title', 'description', 'category', 'eventDate',
      'startTime', 'endTime', 'venue', 'eventType',
      'organizerName', 'contactEmail', 'contactPhone',
      'bannerImage', 'logoImage', 'landingPage',
      'registrationFields', 'ticketCategories',
      'registrationDeadline',
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        organization: req.organization._id,
      },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      event,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Publish or close event
export const updateEventStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['draft', 'published', 'closed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid event status.',
      });
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        organization: req.organization._id,
      },
      { $set: { status } },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: `Event ${status} successfully.`,
      event,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Unable to update event status.',
    });
  }
};

// Delete event
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      organization: req.organization._id,
    });

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Invalid event ID.',
    });
  }
};
