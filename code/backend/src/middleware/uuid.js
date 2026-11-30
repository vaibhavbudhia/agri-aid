const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
module.exports = (req, res, next, id) => UUID.test(id) ? next()
  : res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found.' } });