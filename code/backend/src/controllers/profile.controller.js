// Real profile lookup, protected by requireAuth.
// Owner: Lovish Bansal

const userModel = require('../models/user.model');

async function getProfile(req, res) {
  const user = await userModel.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'user not found' } });
  }
  res.json(user);
}

async function updateProfile(req,res) {
  const { name, region } = req.body;
  if (!name?.trim()) return res.status(400).json({error:{code:'VALIDATION_ERROR',message:'Name is required.'}});
  const { rows } = await require('../config/db').query('UPDATE users SET name=$1,region=$2 WHERE id=$3 RETURNING id,name,phone,email,role,provider_type,region,created_at',[name.trim(),region?.trim()||null,req.user.id]);
  res.json(rows[0]);
}

module.exports = { getProfile, updateProfile };
