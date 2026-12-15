const { asyncHandler } = require('../../utils/httpErrors');
const festEventService = require('../../services/organizer/festEventService');

const listFestEvents = asyncHandler(async (req, res) => {
  const events = await festEventService.listFestEvents(req.fest.id);
  res.status(200).json({
    success: true,
    data: events
  });
});

const createFestEvent = asyncHandler(async (req, res) => {
  const event = await festEventService.createFestEvent(req.fest.id, req.user.id, req.body || {});
  res.status(201).json({
    success: true,
    data: event
  });
});

const getFestEvent = asyncHandler(async (req, res) => {
  const event = await festEventService.getFestEventDetail(req.fest.id, req.params.eventId);
  res.status(200).json({
    success: true,
    data: event
  });
});

const updateFestEvent = asyncHandler(async (req, res) => {
  const event = await festEventService.updateFestEvent(req.fest.id, req.params.eventId, req.body || {});
  res.status(200).json({
    success: true,
    data: event
  });
});

const deleteFestEvent = asyncHandler(async (req, res) => {
  const result = await festEventService.deleteFestEvent(req.fest.id, req.params.eventId);
  res.status(200).json({
    success: true,
    data: result
  });
});

const getFestEventOrders = asyncHandler(async (req, res) => {
  const orders = await festEventService.getFestEventOrders(req.fest.id, req.params.eventId);
  res.status(200).json({
    success: true,
    data: orders
  });
});

const getFestEventAttendees = asyncHandler(async (req, res) => {
  const attendees = await festEventService.getFestEventAttendees(req.fest.id, req.params.eventId);
  res.status(200).json({
    success: true,
    data: attendees
  });
});

module.exports = {
  listFestEvents,
  createFestEvent,
  getFestEvent,
  updateFestEvent,
  deleteFestEvent,
  getFestEventOrders,
  getFestEventAttendees
};
