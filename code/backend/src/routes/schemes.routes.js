const express = require('express');
const router = express.Router();
router.param('id', require('../middleware/uuid'));
const { requireAuth } = require('../middleware/auth.middleware');
const { getEligibleSchemes, listSchemes, applyToScheme } = require('../controllers/schemes.controller');

router.get('/', requireAuth, listSchemes);
router.get('/eligible', requireAuth, getEligibleSchemes);
router.post('/:id/applications', requireAuth, applyToScheme);

module.exports = router;
