const express = require('express');
const router = express.Router();
router.param('id', require('../middleware/uuid'));
const { requireAuth } = require('../middleware/auth.middleware');
const { getProfile, updateProfile } = require('../controllers/profile.controller');

router.get('/', requireAuth, getProfile);
router.patch('/', requireAuth, updateProfile);

module.exports = router;
