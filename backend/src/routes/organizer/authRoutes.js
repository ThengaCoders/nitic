const express = require('express');
const { register, login, me } = require('../../controllers/organizer/authController');
const { requireAuth } = require('../../middleware/authenticate');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, me);

module.exports = router;
