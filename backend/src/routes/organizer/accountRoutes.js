const express = require('express');
const { updateProfile, updatePassword } = require('../../controllers/organizer/accountController');
const { requireAuth } = require('../../middleware/authenticate');

const router = express.Router();

router.use(requireAuth);
router.patch('/profile', updateProfile);
router.patch('/password', updatePassword);

module.exports = router;
