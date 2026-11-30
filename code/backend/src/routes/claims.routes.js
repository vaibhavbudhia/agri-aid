const express = require('express');
const router = express.Router();
router.param('id', require('../middleware/uuid'));
const { requireAuth } = require('../middleware/auth.middleware');
const { createClaim, uploadClaimDocument, listClaims } = require('../controllers/claims.controller');

router.get('/', requireAuth, listClaims);
router.post('/', requireAuth, createClaim);
router.post('/:id/documents', requireAuth, uploadClaimDocument);

module.exports = router;
