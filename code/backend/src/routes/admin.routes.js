const express = require('express');
const router = express.Router();
router.param('id', require('../middleware/uuid'));
const { requireAuth } = require('../middleware/auth.middleware');
const { listSchemes, createScheme, updateScheme, listClaims, updateClaim, listUsers, deactivateUser } = require('../controllers/admin.controller');

router.use(requireAuth, (req,res,next) => req.user.role === 'admin' ? next() : res.status(403).json({error:{code:'FORBIDDEN',message:'Admin access required.'}}));
router.get('/schemes', listSchemes);
router.post('/schemes', createScheme);
router.patch('/schemes/:id', updateScheme);
router.get('/claims', listClaims);
router.patch('/claims/:id', updateClaim);
router.get('/users', listUsers);
router.patch('/users/:id/deactivate', deactivateUser);

module.exports = router;
