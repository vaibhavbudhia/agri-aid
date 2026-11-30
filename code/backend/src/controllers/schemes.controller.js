const schemes=require('../models/scheme.model');
const users=require('../models/user.model');
async function listSchemes(req,res){res.json({results:await schemes.list()});}
function eligibilitySummary(rules={}) { const parts=[]; if (rules.regions?.length) parts.push(`Available in: ${rules.regions.join(', ')}`); if (rules.maxLandSize != null) parts.push(`Land holding up to ${rules.maxLandSize} hectares`); if (rules.minLandSize != null) parts.push(`Land holding of at least ${rules.minLandSize} hectares`); return parts.join(' · ') || 'Check the official scheme guidelines for current eligibility.'; }
async function getEligibleSchemes(req,res){const profile=await users.findById(req.user.id);const rows=await schemes.eligible(profile||{});res.json({results:rows.map(s=>({...s,eligible:s.region_match!==false,eligibility_summary:eligibilitySummary(s.eligibility_rules)}))});}
async function applyToScheme(req,res){if(req.user.role!=='farmer')return res.status(403).json({error:{code:'FORBIDDEN',message:'Only farmers can save scheme interest.'}});const scheme=(await schemes.list()).find(s=>s.id===req.params.id);if(!scheme)return res.status(404).json({error:{code:'NOT_FOUND',message:'Scheme not found.'}});res.status(201).json(await schemes.apply(req.user.id,scheme.id)||{status:'applied'});}
module.exports={getEligibleSchemes,listSchemes,applyToScheme};
