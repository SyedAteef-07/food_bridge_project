const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  listingId: { type: String, required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  ngo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  status: { type: String, default: 'submitted' }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', FeedbackSchema);
