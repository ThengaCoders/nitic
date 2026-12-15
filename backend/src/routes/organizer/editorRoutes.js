const express = require('express');
const { requireAuth } = require('../../middleware/authenticate');
const { requireFestEditor, requireFestOwnerOrEditor } = require('../../middleware/authorizeFest');
const {
  listEditorFests,
  getEditorFest,
  leaveFest
} = require('../../controllers/organizer/editorController');

const router = express.Router();

router.use(requireAuth);
router.get('/fests', listEditorFests);
router.get('/fests/:festId', requireFestOwnerOrEditor, getEditorFest);
router.delete('/fests/:festId/leave', requireFestEditor, leaveFest);

module.exports = router;
