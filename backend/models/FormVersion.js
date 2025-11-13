const mongoose = require('mongoose');

const formVersionSchema = new mongoose.Schema({
  version: {
    type: Number,
    required: true,
    unique: true
  },
  questions: [{
    id: String,
    type: {
      type: String,
      enum: ['text', 'textarea', 'rating', 'select', 'checkbox'],
      required: true
    },
    label: String,
    required: Boolean,
    options: [String], // For select and checkbox types
    placeholder: String
  }],
  isActive: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure only one active version
formVersionSchema.pre('save', async function(next) {
  if (this.isActive) {
    await this.constructor.updateMany(
      { _id: { $ne: this._id } },
      { isActive: false }
    );
  }
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('FormVersion', formVersionSchema);

