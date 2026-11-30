const db = require('../config/db');

async function list(farmerId) {
  const { rows } = await db.query(
    `SELECT c.*, COALESCE(json_agg(json_build_object('id', d.id, 'file_url', d.file_url, 'uploaded_at', d.uploaded_at)) FILTER (WHERE d.id IS NOT NULL), '[]'::json) AS documents
     FROM insurance_claims c LEFT JOIN claim_documents d ON d.claim_id = c.id
     WHERE c.farmer_id = $1 GROUP BY c.id ORDER BY c.updated_at DESC, c.incident_date DESC`,
    [farmerId]
  );
  return rows;
}

async function create({ farmerId, crop, incidentDate, latitude, longitude, damageDescription, supportingDetails }) {
  const { rows } = await db.query(
    `INSERT INTO insurance_claims (farmer_id, crop, incident_date, latitude, longitude, damage_description, supporting_details, status, submitted_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, 'submitted', now(), now()) RETURNING *`,
    [farmerId, crop, incidentDate, latitude, longitude, damageDescription, supportingDetails || null]
  );
  return rows[0];
}

async function addDocument(claimId, fileUrl) {
  const { rows } = await db.query('INSERT INTO claim_documents (claim_id, file_url) VALUES ($1, $2) RETURNING *', [claimId, fileUrl]);
  return rows[0];
}

module.exports = { list, create, addDocument };
