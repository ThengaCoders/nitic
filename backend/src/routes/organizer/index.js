const express = require('express');
const authRoutes = require('./authRoutes');
const accountRoutes = require('./accountRoutes');
const festRoutes = require('./festRoutes');
const standaloneEventRoutes = require('./standaloneEventRoutes');
const editorRoutes = require('./editorRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/account', accountRoutes);
router.use('/fests', festRoutes);
router.use('/standalone-events', standaloneEventRoutes);
router.use('/editor', editorRoutes);

module.exports = router;
