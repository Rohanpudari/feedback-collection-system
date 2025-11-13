const mongoose = require('mongoose');
const crypto = require('crypto');

// Encryption utility
const algorithm = 'aes-256-cbc';
const key = Buffer.from(process.env.ENCRYPTION_KEY || 'default-key-32-characters-long!!', 'utf8').slice(0, 32);
const ivLength = 16;

function encrypt(text) {
  if (!text) return text;
  const iv = crypto.randomBytes(ivLength);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

function decrypt(encryptedText) {
  if (!encryptedText || !encryptedText.includes(':')) return encryptedText;
  const parts = encryptedText.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

const feedbackSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  formVersion: {
    type: Number,
    default: 1
  },
  responses: [{
    question: String,
    answer: String
  }],
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'archived'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  history: [{
    action: String,
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    changes: mongoose.Schema.Types.Mixed
  }]
});

// Encrypt sensitive data before saving
feedbackSchema.pre('save', function(next) {
  if (this.isModified('comment') && this.comment) {
    this.comment = encrypt(this.comment);
  }
  if (this.isModified('responses')) {
    this.responses = this.responses.map(r => ({
      question: r.question,
      answer: encrypt(r.answer)
    }));
  }
  this.updatedAt = Date.now();
  next();
});

// Decrypt when retrieving
feedbackSchema.methods.decryptData = function() {
  const feedback = this.toObject();
  if (feedback.comment) {
    feedback.comment = decrypt(feedback.comment);
  }
  if (feedback.responses) {
    feedback.responses = feedback.responses.map(r => ({
      question: r.question,
      answer: decrypt(r.answer)
    }));
  }
  return feedback;
};

// Static method to decrypt multiple feedbacks
feedbackSchema.statics.decryptFeedbacks = function(feedbacks) {
  return feedbacks.map(fb => {
    const decrypted = fb.decryptData();
    return decrypted;
  });
};

module.exports = mongoose.model('Feedback', feedbackSchema);

