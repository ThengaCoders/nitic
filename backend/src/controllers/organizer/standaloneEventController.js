const { asyncHandler } = require('../../utils/httpErrors');
const standaloneEventService = require('../../services/organizer/standaloneEventService');

const listStandaloneEvents = asyncHandler(async (req, res) => {
  const events = await standaloneEventService.listStandaloneEvents(req.user.id);
  res.status(200).json({
    success: true,
    data: events
  });
});

const createStandaloneEvent = asyncHandler(async (req, res) => {
  const event = await standaloneEventService.createStandaloneEvent(req.user.id, req.body || {});
  res.status(201).json({
    success: true,
    data: event
  });
});

const getStandaloneEvent = asyncHandler(async (req, res) => {
  const event = await standaloneEventService.getStandaloneEventDetail(req.standaloneEvent);
  res.status(200).json({
    success: true,
    data: event
  });
});

const updateStandaloneEvent = asyncHandler(async (req, res) => {
  const event = await standaloneEventService.updateStandaloneEvent(req.standaloneEvent, req.body || {});
  res.status(200).json({
    success: true,
    data: event
  });
});

const deleteStandaloneEvent = asyncHandler(async (req, res) => {
  const result = await standaloneEventService.deleteStandaloneEvent(req.standaloneEvent);
  res.status(200).json({
    success: true,
    data: result
  });
});

const getStandaloneEventOrders = asyncHandler(async (req, res) => {
  const orders = await standaloneEventService.getStandaloneEventOrders(req.standaloneEvent.id);
  res.status(200).json({
    success: true,
    data: orders
  });
});

const getStandaloneEventAttendees = asyncHandler(async (req, res) => {
  const attendees = await standaloneEventService.getStandaloneEventAttendees(req.standaloneEvent.id);
  res.status(200).json({
    success: true,
    data: attendees
  });
});

module.exports = {
  listStandaloneEvents,
  createStandaloneEvent,
  getStandaloneEvent,
  updateStandaloneEvent,
  deleteStandaloneEvent,
  getStandaloneEventOrders,
  getStandaloneEventAttendees
};
