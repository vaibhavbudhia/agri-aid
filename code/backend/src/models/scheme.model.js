const db=require('../config/db');
const list=async()=> (await db.query('SELECT * FROM schemes WHERE is_active=true ORDER BY name')).rows;
const eligible=async(profile)=> (await db.query('SELECT s.*, CASE WHEN jsonb_typeof(s.eligibility_rules->\'regions\')=\'array\' AND jsonb_array_length(s.eligibility_rules->\'regions\')>0 AND NOT (s.eligibility_rules->\'regions\' ? $1) THEN false ELSE true END AS region_match FROM schemes s WHERE s.is_active=true ORDER BY s.name',[profile.region||''])).rows;
const apply=async(userId,schemeId)=> (await db.query(`INSERT INTO scheme_applications(farmer_id,scheme_id,status) VALUES($1,$2,'applied') ON CONFLICT DO NOTHING RETURNING *`,[userId,schemeId])).rows[0];
module.exports={list,eligible,apply};
