// Copy only the allowed fields from req.body (prevents mass assignment, e.g. role: 'admin').
module.exports = (body, fields) =>
  Object.fromEntries(fields.filter((f) => body?.[f] !== undefined).map((f) => [f, body[f]]));
