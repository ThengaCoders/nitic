const express = require('express');
const { requireAuth } = require('../../middleware/authenticate');
const { requireStandaloneOwner } = require('../../middleware/authorizeStandaloneEvent');
const {
  listStandaloneEvents,
  createStandaloneEvent,
  getStandaloneEvent,
  updateStandaloneEvent,
  deleteStandaloneEvent,
  getStandaloneEventOrders,
  getStandaloneEventAttendees
} = require('../../controllers/organizer/standaloneEventController');

const router = express.Router();

router.use(requireAuth);
router.get('/', listStandaloneEvents);
router.post('/', createStandaloneEvent);
router.get('/:eventId', requireStandaloneOwner, getStandaloneEvent);
router.patch('/:eventId', requireStandaloneOwner, updateStandaloneEvent);
router.delete('/:eventId', requireStandaloneOwner, deleteStandaloneEvent);
router.get('/:eventId/orders', requireStandaloneOwner, getStandaloneEventOrders);
router.get('/:eventId/attendees', requireStandaloneOwner, getStandaloneEventAttendees);

module.exports = router;
