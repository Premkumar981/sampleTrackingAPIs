const express = require('express');
// Update the require statement to include the new function
const { addSample, markSampleCollected, getAgentSamples, reportDelay } = require('../controllers/sample.controller');
const { protect } = require('../middleware/auth.middleware');
const router = express.Router();

router.use(protect);

router.post('/', addSample);
router.get('/', getAgentSamples);
router.patch('/:id/collect', markSampleCollected);
// Add the new route
router.post('/:id/delay', reportDelay);

module.exports = router;