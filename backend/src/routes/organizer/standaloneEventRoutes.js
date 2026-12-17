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
const {
  listVerifierPasses,
  createVerifierPass,
  revokeVerifierPass
} = require('../../controllers/organizer/verifierPassController');

const router = express.Router();

router.use(requireAuth);
router.get('/', listStandaloneEvents);
router.post('/', createStandaloneEvent);
router.get('/:eventId', requireStandaloneOwner, getStandaloneEvent);
router.patch('/:eventId', requireStandaloneOwner, updateStandaloneEvent);
router.delete('/:eventId', requireStandaloneOwner, deleteStandaloneEvent);
router.get('/:eventId/orders', requireStandaloneOwner, getStandaloneEventOrders);
router.get('/:eventId/attendees', requireStandaloneOwner, getStandaloneEventAttendees);
router.get('/:eventId/verifier-passes', requireStandaloneOwner, listVerifierPasses);
router.post('/:eventId/verifier-passes', requireStandaloneOwner, createVerifierPass);
router.post('/:eventId/verifier-passes/:passId/revoke', requireStandaloneOwner, revokeVerifierPass);

module.exports = router;
