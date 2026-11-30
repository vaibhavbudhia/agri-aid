const express = require('express');
const router = express.Router();
// router.param('id', require('../middleware/uuid'));
const { register, login } = require('../controllers/auth.controller');

router.post('/register', register);
router.post('/login', login);

module.exports = router;
