const express = require('express');
const router = express.Router();
router.param('id', require('../middleware/uuid'));
const { requireAuth } = require('../middleware/auth.middleware');
const {
  listResources,
  createResource,
  addAvailability,
  listAvailability,
  updateResource,
  retireResource,
} = require('../controllers/resources.controller');

router.get('/', listResources);
router.post('/', requireAuth, createResource);
router.get('/:id/availability', listAvailability);
router.post('/:id/availability', requireAuth, addAvailability);
router.patch('/:id', requireAuth, updateResource);
router.delete('/:id', requireAuth, retireResource);

module.exports = router;
