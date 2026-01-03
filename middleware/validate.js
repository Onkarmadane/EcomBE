// middleware/validate.js
module.exports = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) {
    const err = new Error('Validation failed');
    err.status = 400;
    err.details = error.details.map(d => d.message);
    return next(err); // ← Important: use next(err), not res.json()
  }
  next();
};