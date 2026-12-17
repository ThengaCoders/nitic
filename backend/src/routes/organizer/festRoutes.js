const express = require('express');
const { requireAuth } = require('../../middleware/authenticate');
const { requireFestOwner, requireFestOwnerOrEditor } = require('../../middleware/authorizeFest');
const {
  listFests,
  createFest,
  getFest,
  updateFest,
  deleteFest,
  getFestOrders,
  getFestAttendees
} = require('../../controllers/organizer/festController');
const {
  listMembers,
  inviteMember,
  removeMember
} = require('../../controllers/organizer/festMemberController');
const {
  listFestEvents,
  createFestEvent,
  getFestEvent,
  updateFestEvent,
  deleteFestEvent,
  getFestEventOrders,
  getFestEventAttendees
} = require('../../controllers/organizer/festEventController');
const {
  listVerifierPasses,
  createVerifierPass,
  revokeVerifierPass
} = require('../../controllers/organizer/verifierPassController');

const router = express.Router();

router.use(requireAuth);

// Fest collection
router.get('/', listFests);
router.post('/', createFest);

// Owner-only fest settings, analytics, orders, attendees, and team management
router.get('/:festId', requireFestOwner, getFest);
router.patch('/:festId', requireFestOwner, updateFest);
router.delete('/:festId', requireFestOwner, deleteFest);
router.get('/:festId/orders', requireFestOwner, getFestOrders);
router.get('/:festId/attendees', requireFestOwner, getFestAttendees);

router.get('/:festId/members', requireFestOwner, listMembers);
router.post('/:festId/members', requireFestOwner, inviteMember);
router.delete('/:festId/members/:memberId', requireFestOwner, removeMember);

// Gate verifier passes: owner only
router.get('/:festId/verifier-passes', requireFestOwner, listVerifierPasses);
router.post('/:festId/verifier-passes', requireFestOwner, createVerifierPass);
router.post('/:festId/verifier-passes/:passId/revoke', requireFestOwner, revokeVerifierPass);

// Fest events: owner OR invited editor can list, create, update, and delete events
router.get('/:festId/events', requireFestOwnerOrEditor, listFestEvents);
router.post('/:festId/events', requireFestOwnerOrEditor, createFestEvent);
router.patch('/:festId/events/:eventId', requireFestOwnerOrEditor, updateFestEvent);
router.delete('/:festId/events/:eventId', requireFestOwnerOrEditor, deleteFestEvent);

// Child event overview/orders/attendees: strictly fest owner only
router.get('/:festId/events/:eventId', requireFestOwner, getFestEvent);
router.get('/:festId/events/:eventId/orders', requireFestOwner, getFestEventOrders);
router.get('/:festId/events/:eventId/attendees', requireFestOwner, getFestEventAttendees);

module.exports = router;
