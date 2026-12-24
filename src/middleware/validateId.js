const mongoose = require('mongoose');
const HttpError = require('../utils/HttpError');

// Use with router.param('id', validateId) so bad path parameters return 400.
module.exports = (req, res, next, value) => {
  if (!mongoose.isValidObjectId(value)) throw new HttpError(400, 'Invalid id');
  next();
};
