// Shared schema options: timestamps, and JSON output that uses `id` and hides internals.
module.exports = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (doc, ret) => {
      delete ret._id;
      delete ret.passwordHash;
      return ret;
    },
  },
};
