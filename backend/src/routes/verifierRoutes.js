const express = require('express');
const { requireVerifier } = require('../middleware/authenticateVerifier');
const { createSession, getSession, checkIn } = require('../controllers/verifierController');

const router = express.Router();

router.post('/session', createSession);
router.get('/me', requireVerifier, getSession);
router.post('/check-in', requireVerifier, checkIn);

module.exports = router;
