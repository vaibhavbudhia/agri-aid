const express = require('express');
const router = express.Router();
router.param('id', require('../middleware/uuid'));
const { requireAuth } = require('../middleware/auth.middleware');
const { addLedgerEntry, getLedgerSummary, updateLedgerEntry, deleteLedgerEntry } = require('../controllers/ledger.controller');

router.post('/', requireAuth, addLedgerEntry);
router.get('/', requireAuth, getLedgerSummary);
router.patch('/:id', requireAuth, updateLedgerEntry);
router.delete('/:id', requireAuth, deleteLedgerEntry);

module.exports = router;
