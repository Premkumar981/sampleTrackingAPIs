const express = require('express');
const authRoutes = require('./auth.routes');
const sampleRoutes = require('./sample.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/samples', sampleRoutes);

module.exports = router;