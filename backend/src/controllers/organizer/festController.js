const { asyncHandler } = require('../../utils/httpErrors');
const festService = require('../../services/organizer/festService');

const listFests = asyncHandler(async (req, res) => {
  const fests = await festService.listOwnedFests(req.user.id);
  res.status(200).json({
    success: true,
    data: fests
  });
});

const createFest = asyncHandler(async (req, res) => {
  const fest = await festService.createFest(req.user.id, req.body || {});
  res.status(201).json({
    success: true,
    data: fest
  });
});

const getFest = asyncHandler(async (req, res) => {
  const fest = await festService.getFestDetail(req.fest);
  res.status(200).json({
    success: true,
    data: fest
  });
});

const updateFest = asyncHandler(async (req, res) => {
  const fest = await festService.updateFest(req.fest, req.body || {});
  res.status(200).json({
    success: true,
    data: fest
  });
});

const deleteFest = asyncHandler(async (req, res) => {
  const result = await festService.deleteFest(req.fest);
  res.status(200).json({
    success: true,
    data: result
  });
});

const getFestOrders = asyncHandler(async (req, res) => {
  const orders = await festService.getFestOrders(req.fest.id);
  res.status(200).json({
    success: true,
    data: orders
  });
});

const getFestAttendees = asyncHandler(async (req, res) => {
  const attendees = await festService.getFestAttendees(req.fest.id);
  res.status(200).json({
    success: true,
    data: attendees
  });
});

module.exports = {
  listFests,
  createFest,
  getFest,
  updateFest,
  deleteFest,
  getFestOrders,
  getFestAttendees
};
