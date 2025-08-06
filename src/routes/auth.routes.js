const express = require('express');
const { registerAgent, loginAgent } = require('../controllers/auth.controller');
const router = express.Router();

router.post('/register', registerAgent);
router.post('/login', loginAgent);

module.exports = router;